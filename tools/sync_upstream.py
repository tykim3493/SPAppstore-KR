#!/usr/bin/env python3
"""Autonomous upstream sync for tykim3493/SPAppstore-KR.

Pure Python 3 standard library. Zero LLM / API-credit cost.
Fetches latest verified packages from trusted OpenIHU / SPAppstore community repositories,
verifies SHA-256 integrity, mirrors packages + icons + source links, updates spappstore.json
and docs/catalog.json, and validates with repo-tool.py check & check-conflicts.py.
"""
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone, timedelta

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
INDEX_PATH = os.path.join(REPO, "spappstore.json")
CATALOG_PATH = os.path.join(REPO, "docs", "catalog.json")
README_PATH = os.path.join(REPO, "README.md")
FEEDBACK_HTML_PATH = os.path.join(REPO, "docs", "feedback.html")
UPDATES_HTML_PATH = os.path.join(REPO, "docs", "updates.html")
CONSOLE_STATE_PATH = os.path.join(os.path.dirname(REPO), "console", "state.json")
PKGS_DIR = os.path.join(REPO, "packages")
IMGS_DIR = os.path.join(REPO, "images")
SRCS_DIR = os.path.join(REPO, "sources")
LICS_DIR = os.path.join(REPO, "licenses")

KST = timezone(timedelta(hours=9))
UA = "SPAppstore-KR-Sync/1.0 (+https://github.com/tykim3493/SPAppstore-KR)"

KR_SUMMARIES = {
    "0X000000EC": "9인치 전체화면 CarPlay(60fps) · Android Auto · 계기판 실시간 지도 및 한국형 대시보드",
    "0X4F4900EC": "IHU 3.0(2016~2018년식) 전용 9인치 전체화면 CarPlay · Android Auto · 계기판 지도 및 한국형 대시보드",
    "0X000000B9": "9인치 전체화면 CarPlay(60fps) 및 계기판 실시간 지도 연동",
    "0X000000DA": "[Sensus Play 사용 시 설치 금지 · USB 충돌] 단독 Android Auto 앱 (Sensus Play 미설치 차량 전용)",
    "0X000000DB": "9인치 단독 전체화면 CarPlay (748×856)",
    "0X000000D3": "실시간 기상 및 주간 예보",
    "0X000000D5": "네트워크 기반 차량 로그 수집 도구",
    "0X000000E0": "차량용 WireGuard VPN 클라이언트",
    "0X000000D9": "온라인 체스 대국 클라이언트",
    "0X000000D0": "클래식 DOOM 쉐어웨어",
}

# Trusted upstream repositories and curated app IDs to auto-mirror
UPSTREAM_REPOS = [
    {
        "repo": "Zephyre195/lysviewv2.0",
        "branch": "main",
        "allow_ids": {
            "0x000000B9": KR_SUMMARIES["0X000000B9"],
        },
    },
    {
        "repo": "aaayd/SPAppstore-Repo",
        "branch": "main",
        "allow_ids": {
            "0x000000DA": KR_SUMMARIES["0X000000DA"],
            "0x000000B9": KR_SUMMARIES["0X000000B9"],
            "0x000000D3": KR_SUMMARIES["0X000000D3"],
            "0x000000D5": KR_SUMMARIES["0X000000D5"],
            "0x000000E0": KR_SUMMARIES["0X000000E0"],
            "0x000000D9": KR_SUMMARIES["0X000000D9"],
            "0x000000D0": KR_SUMMARIES["0X000000D0"],
        },
    },
    {
        "repo": "klusekP/CarPlayFull",
        "branch": "main",
        "allow_all": True,
        "prefix": "",
    },
]


def http_get_bytes(url, timeout=45):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def http_get_json(url):
    return json.loads(http_get_bytes(url, timeout=20).decode("utf-8"))


def sha256_bytes(data):
    return hashlib.sha256(data).hexdigest().lower()


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while True:
            chunk = f.read(65536)
            if not chunk:
                break
            h.update(chunk)
    return h.hexdigest().lower()


def load_index():
    if os.path.isfile(INDEX_PATH):
        with open(INDEX_PATH, encoding="utf-8") as f:
            return json.load(f)
    return {
        "format": 1,
        "name": "OpenIHU Korea (SPAppstore-KR)",
        "discoverable": True,
        "apps": [],
    }


def save_json(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")
    os.replace(tmp, path)


def normalize_id(val):
    return str(val).strip().upper() if val else ""


POLICY_PATH = os.path.join(REPO, "sync-policy.json")


def load_disabled_ids():
    if not os.path.isfile(POLICY_PATH):
        return set()
    try:
        with open(POLICY_PATH, encoding="utf-8") as f:
            data = json.load(f)
        return {normalize_id(x) for x in data.get("disabledIds", []) if x}
    except Exception:
        return set()


def _ver_key(ver_str):
    parts = []
    for tok in str(ver_str or "").replace("-", ".").split("."):
        parts.append((0, int(tok)) if tok.isdigit() else (1, tok))
    return tuple(parts)


def read_kd_meta_from_conf():
    conf_path = os.path.join(os.path.dirname(REPO), "apps", "korea-drive", "app.conf")
    ver, code, name = None, None, "Sensus Play"
    if os.path.isfile(conf_path):
        with open(conf_path, encoding="utf-8", errors="replace") as f:
            for line in f:
                s = line.split(";", 1)[0].strip()
                if "=" not in s:
                    continue
                k, v = [p.strip() for p in s.split("=", 1)]
                if k == "VersionName":
                    ver = v
                elif k == "Version" and v.isdigit():
                    code = int(v)
                elif k == "ApplicationName" and v:
                    name = v
    return ver, code, name


def ensure_local_korea_drive(index):
    """Ensure local built Sensus Play zip is registered dynamically in spappstore.json."""
    existing = next((a for a in index.get("apps", []) if normalize_id(a.get("id")) == "0X000000EC"), None)
    existing30 = next((a for a in index.get("apps", []) if normalize_id(a.get("id")) == "0X4F4900EC"), None)
    conf_ver, conf_code, conf_name = read_kd_meta_from_conf()

    pkg_name = None
    ver = None
    code = None

    if conf_ver and os.path.isfile(os.path.join(PKGS_DIR, f"0x000000EC-{conf_ver}.zip")):
        pkg_name = f"0x000000EC-{conf_ver}.zip"
        ver = conf_ver
        code = conf_code or (int(existing.get("versionCode", 1)) if existing else 1)
    elif existing and existing.get("url") and os.path.isfile(os.path.join(REPO, existing["url"])):
        pkg_name = os.path.basename(existing["url"])
        ver = str(existing.get("version", "1.0.0"))
        code = int(existing.get("versionCode", 1))
    else:
        cands = sorted(
            (f for f in os.listdir(PKGS_DIR) if f.startswith("0x000000EC-") and f.endswith(".zip")),
            key=lambda f: _ver_key(f[len("0x000000EC-"):-len(".zip")]),
        )
        if not cands:
            return False
        pkg_name = cands[-1]
        ver = pkg_name[len("0x000000EC-"):-len(".zip")]
        code = int(existing.get("versionCode", 1)) if existing else 1

    pkg_path = os.path.join(PKGS_DIR, pkg_name)
    size = os.path.getsize(pkg_path)
    digest = sha256_file(pkg_path)
    entry = {
        "id": "0x000000EC",
        "name": conf_name or "Sensus Play",
        "version": ver,
        "versionCode": code,
        "summary": KR_SUMMARIES["0X000000EC"],
        "author": "tykim3493 / OpenIHU-KR",
        "url": f"packages/{pkg_name}",
        "size": size,
        "sha256": digest,
        "ihu": ["3.1", "3.2"],
    }
    if os.path.isfile(os.path.join(IMGS_DIR, "korea-drive.png")):
        entry["icon"] = "images/korea-drive.png"
    apps = [a for a in index.get("apps", []) if normalize_id(a.get("id")) not in ("0X000000EC", "0X4F4900EC")]
    apps.insert(0, entry)

    # Also register Sensus Play (IHU 3.0) if built and packaged
    cands30 = sorted(
        (f for f in os.listdir(PKGS_DIR) if f.startswith("0x4F4900EC-") and f.endswith(".zip")),
        key=lambda f: _ver_key(f[len("0x4F4900EC-"):-len(".zip")]),
    )
    if cands30 or (existing30 and existing30.get("url") and os.path.isfile(os.path.join(REPO, existing30["url"]))):
        conf30_path = os.path.join(os.path.dirname(REPO), "apps", "korea-drive", "ihu30", "app.conf")
        conf30_ver, conf30_code, name30 = None, None, "Sensus Play (IHU 3.0)"
        if os.path.isfile(conf30_path):
            with open(conf30_path, encoding="utf-8", errors="replace") as f:
                for line in f:
                    s = line.split(";", 1)[0].strip()
                    if "=" not in s:
                        continue
                    k, v = [p.strip() for p in s.split("=", 1)]
                    if k == "VersionName":
                        conf30_ver = v
                    elif k == "Version" and v.isdigit():
                        conf30_code = int(v)
                    elif k == "ApplicationName" and v:
                        name30 = v
        elif existing30 and existing30.get("name"):
            name30 = existing30["name"]

        if conf30_ver and os.path.isfile(os.path.join(PKGS_DIR, f"0x4F4900EC-{conf30_ver}.zip")):
            pkg30 = f"0x4F4900EC-{conf30_ver}.zip"
            ver30 = conf30_ver
            code30 = conf30_code or (int(existing30.get("versionCode", 1)) if existing30 else 1)
        elif existing30 and existing30.get("url") and os.path.isfile(os.path.join(REPO, existing30["url"])):
            pkg30 = os.path.basename(existing30["url"])
            ver30 = str(existing30.get("version", "1.0.0"))
            code30 = int(existing30.get("versionCode", 1))
        else:
            pkg30 = cands30[-1]
            ver30 = pkg30[len("0x4F4900EC-"):-len(".zip")]
            code30 = int(existing30.get("versionCode", 1)) if existing30 else 1

        p30 = os.path.join(PKGS_DIR, pkg30)
        entry30 = {
            "id": "0x4F4900EC",
            "name": name30,
            "version": ver30,
            "versionCode": code30,
            "summary": KR_SUMMARIES["0X4F4900EC"],
            "author": "tykim3493 / OpenIHU-KR",
            "url": f"packages/{pkg30}",
            "size": os.path.getsize(p30),
            "sha256": sha256_file(p30),
            "ihu": ["3.0"],
        }
        if os.path.isfile(os.path.join(IMGS_DIR, "korea-drive.png")):
            entry30["icon"] = "images/korea-drive.png"
        apps.insert(1, entry30)

    index["apps"] = apps
    return True


def sync_source(index, src_cfg, disabled_ids=None):
    disabled_ids = disabled_ids or set()
    repo_slug = src_cfg["repo"]
    branch = src_cfg.get("branch", "main")
    raw_base = f"https://raw.githubusercontent.com/{repo_slug}/{branch}/"
    idx_url = raw_base + "spappstore.json"
    print(f"[sync] Fetching {idx_url}")
    try:
        up = http_get_json(idx_url)
    except Exception as e:
        print(f"[warn] Failed to fetch {repo_slug}: {e}")
        return 0

    changed = 0
    local_by_id = {normalize_id(a.get("id")): a for a in index.get("apps", [])}

    for up_app in up.get("apps", []):
        aid = normalize_id(up_app.get("id"))
        if not aid or aid in ("0X000000EC", "0X4F4900EC"):
            continue
        if aid == "0X000000C1":  # Never mirror Homebrew Store itself into app list
            continue
        if aid in disabled_ids:
            print(f"  [paused] {up_app.get('name')} ({aid}) skipped by sync-policy.json")
            continue
        allow_ids = {normalize_id(k): v for k, v in src_cfg.get("allow_ids", {}).items()}
        if not src_cfg.get("allow_all") and aid not in allow_ids:
            continue

        up_vc = int(up_app.get("versionCode", 0))
        cur = local_by_id.get(aid)
        cur_vc = int(cur.get("versionCode", 0)) if cur else -1
        if cur and up_vc <= cur_vc:
            print(f"  [ok] {up_app.get('name')} ({aid}) already up-to-date v{cur.get('version')} ({cur_vc})")
            continue

        rel_url = str(up_app.get("url", "")).strip()
        if not rel_url:
            continue
        dl_url = rel_url if rel_url.startswith("https://") else urllib.parse.urljoin(raw_base, rel_url)
        ext = ".vbf" if rel_url.lower().endswith(".vbf") else ".zip"
        ver = str(up_app.get("version", "0.0.0")).replace("/", "-")
        local_pkg_name = f"{aid.replace('0X', '0x')}-{ver}{ext}"
        local_pkg_path = os.path.join(PKGS_DIR, local_pkg_name)

        try:
            blob = http_get_bytes(dl_url, timeout=90)
        except Exception as e:
            print(f"  [warn] Download failed for {aid} from {dl_url}: {e}")
            continue

        actual_sha = sha256_bytes(blob)
        expected_sha = str(up_app.get("sha256", "")).lower().strip()
        if expected_sha and actual_sha != expected_sha:
            print(f"  [skip] SHA-256 mismatch for {aid}: expected={expected_sha[:12]} actual={actual_sha[:12]}")
            continue

        # Save verified package
        with open(local_pkg_path, "wb") as f:
            f.write(blob)

        # Mirror icon if available
        local_icon = None
        up_icon = up_app.get("icon")
        if up_icon:
            icon_url = up_icon if up_icon.startswith("https://") else urllib.parse.urljoin(raw_base, up_icon)
            icon_name = f"{aid.lower()}.png"
            try:
                iblob = http_get_bytes(icon_url, timeout=20)
                if iblob[:8] == b"\x89PNG\r\n\x1a\n":
                    with open(os.path.join(IMGS_DIR, icon_name), "wb") as f:
                        f.write(iblob)
                    local_icon = f"images/{icon_name}"
            except Exception:
                pass

        orig_summary = str(up_app.get("summary", "")).strip()
        summary = KR_SUMMARIES.get(aid) or orig_summary

        new_entry = {
            "id": up_app.get("id"),
            "name": up_app.get("name"),
            "version": up_app.get("version"),
            "versionCode": up_vc,
            "summary": summary[:400],
            "author": up_app.get("author", repo_slug),
            "url": f"packages/{local_pkg_name}",
            "size": len(blob),
            "sha256": actual_sha,
        }
        if up_app.get("ihu"):
            new_entry["ihu"] = up_app["ihu"]
        if local_icon:
            new_entry["icon"] = local_icon

        # Replace entry in index
        index["apps"] = [a for a in index["apps"] if normalize_id(a.get("id")) != aid]
        index["apps"].append(new_entry)
        local_by_id[aid] = new_entry
        changed += 1
        print(f"  [updated] {new_entry['name']} ({aid}) -> v{ver} ({len(blob)//1024} KB, sha256={actual_sha[:10]})")

    return changed


def check_latest_store_release():
    try:
        rel = http_get_json("https://api.github.com/repos/aaayd/SPAppstore/releases/latest")
        return {
            "tag": rel.get("tag_name", ""),
            "publishedAt": rel.get("published_at", ""),
            "url": rel.get("html_url", ""),
        }
    except Exception:
        return {"tag": "", "publishedAt": "", "url": "https://github.com/aaayd/SPAppstore/releases/latest"}


def parse_semver_tuple(ver):
    parts = []
    for tok in str(ver or "").lstrip("vV").split("."):
        digits = "".join(ch for ch in tok if ch.isdigit())
        parts.append(int(digits) if digits else 0)
    while len(parts) < 3:
        parts.append(0)
    return tuple(parts[:3])


def load_console_state():
    if not os.path.isfile(CONSOLE_STATE_PATH):
        return {}
    try:
        with open(CONSOLE_STATE_PATH, encoding="utf-8") as f:
            data = json.load(f)
            return data if isinstance(data, dict) else {}
    except Exception:
        return {}


def check_latest_kr_store_release():
    try:
        rel = http_get_json("https://api.github.com/repos/tykim3493/SPAppstore-KR/releases/latest")
        return str(rel.get("tag_name", "")).lstrip("vV")
    except Exception:
        return ""


def check_latest_openihu_commit():
    try:
        commits = http_get_json("https://api.github.com/repos/x119/OpenIHU/commits?per_page=1")
        if isinstance(commits, list) and commits:
            return str(commits[0].get("sha", ""))[:7]
    except Exception:
        pass
    return ""


def build_core_components(index, store_rel, prev_cat, skip_network):
    apps_by_id = {normalize_id(a.get("id")): a for a in index.get("apps", [])}
    prev_core = prev_cat.get("coreComponents", {}) if isinstance(prev_cat, dict) else {}
    state = load_console_state()

    sp_ver = str((apps_by_id.get("0X000000EC") or {}).get("version") or (prev_core.get("sensusPlay") or {}).get("version") or "")
    aa_ver = str((apps_by_id.get("0X000000DA") or {}).get("version") or (prev_core.get("androidAuto") or {}).get("version") or "")

    kr_ver = str(state.get("publishedStoreKrVersion") or "").lstrip("vV")
    if not kr_ver and not skip_network:
        kr_ver = check_latest_kr_store_release()
    if not kr_ver:
        kr_ver = str((prev_core.get("homebrewKr") or {}).get("version") or "1.7.0").lstrip("vV")

    upstream_tag = str((store_rel or {}).get("tag") or "").lstrip("vV")
    if not upstream_tag or parse_semver_tuple(kr_ver) > parse_semver_tuple(upstream_tag):
        upstream_tag = kr_ver

    reviewed = state.get("reviewedCommits") if isinstance(state.get("reviewedCommits"), dict) else {}
    openihu_sha = str(reviewed.get("OpenIHU") or "")[:7]
    if not openihu_sha and not skip_network:
        openihu_sha = check_latest_openihu_commit()
    if not openihu_sha:
        openihu_sha = str((prev_core.get("openIhuSdk") or {}).get("commit") or "")[:7]

    return {
        "sensusPlay": {
            "version": sp_ver,
            "sub": "IHU 3.2 · IHU 3.0 동시 지원",
        },
        "homebrewKr": {
            "version": kr_ver,
            "upstreamTag": upstream_tag,
            "sub": f"SPAppstore v{upstream_tag} 원소스 동기화",
        },
        "androidAuto": {
            "version": aa_ver,
            "sub": "IHU 3.0 · 3.1 · 3.2 엔진",
        },
        "openIhuSdk": {
            "version": "WinCE 7",
            "commit": openihu_sha,
            "sub": f"OpenIHU {openihu_sha} 기준" if openihu_sha else "OpenIHU 코어 SDK",
        },
    }


def update_readme(core_components):
    """Keep version numbers and unified source archive name in README.md synchronized."""
    if not os.path.isfile(README_PATH) or not isinstance(core_components, dict):
        return False
    with open(README_PATH, encoding="utf-8") as f:
        text = f.read()
    orig = text
    sp_ver = str((core_components.get("sensusPlay") or {}).get("version") or "").lstrip("vV")
    kr_ver = str((core_components.get("homebrewKr") or {}).get("version") or "").lstrip("vV")
    kr_up = str((core_components.get("homebrewKr") or {}).get("upstreamTag") or kr_ver).lstrip("vV")
    aa_ver = str((core_components.get("androidAuto") or {}).get("version") or "").lstrip("vV")

    if sp_ver:
        text = re.sub(
            r"(1\. \*\*`Sensus Play` \(`0x000000EC` · `0x4F4900EC`, `)v[^`]+(`\)\*\*)",
            rf"\g<1>v{sp_ver}\2",
            text,
        )
        text = re.sub(
            r"sources/(?:KoreaDrive|SensusPlay(?:-(?!IHU30-))?)-?[0-9][^)`]*\.zip",
            f"sources/SensusPlay-{sp_ver}.zip",
            text,
        )
        text = re.sub(
            r"(- `Sensus Play` \(IHU 3\.2 `0x000000EC` · IHU 3\.0 `0x4F4900EC`, `)v[^`]+(`\):)",
            rf"\g<1>v{sp_ver}\2",
            text,
        )
    if kr_ver:
        text = re.sub(
            r"(2\. \*\*`Homebrew KR` \(`)v[^`]+(` Release · `SPAppstore )v[^`]+(` 기반\)\*\*)",
            rf"\g<1>v{kr_ver}\g<2>v{kr_up}\3",
            text,
        )
    if aa_ver:
        text = re.sub(
            r"(- `Android Auto\+` \(`)v[^`]+(`\):)",
            rf"\g<1>v{aa_ver}\2",
            text,
        )

    if text != orig:
        with open(README_PATH, "w", encoding="utf-8") as f:
            f.write(text)
        print(f"[done] README.md synced (Sensus Play v{sp_ver}, Homebrew KR v{kr_ver}, Android Auto+ v{aa_ver}).")
        return True
    return False


def update_feedback_html(core_components):
    """Keep static fallback #wrAppVer options and adminVerInput placeholder synced in docs/feedback.html."""
    if not os.path.isfile(FEEDBACK_HTML_PATH) or not isinstance(core_components, dict):
        return False
    sp_ver = str((core_components.get("sensusPlay") or {}).get("version") or "").lstrip("vV").strip()
    found = set()
    if sp_ver and re.fullmatch(r"\d+\.\d+\.\d+", sp_ver):
        found.add(sp_ver)
    if os.path.isfile(UPDATES_HTML_PATH):
        with open(UPDATES_HTML_PATH, encoding="utf-8") as f:
            up_html = f.read()
        for m in re.finditer(r'<span class="app-name[^"]*">\s*v(\d+\.\d+\.\d+)\s*</span>', up_html):
            found.add(m.group(1))
    if not found:
        return False
    versions = sorted(found, key=parse_semver_tuple, reverse=True)[:14]
    latest_ver = versions[0]

    with open(FEEDBACK_HTML_PATH, encoding="utf-8") as f:
        text = f.read()
    orig = text

    opt_lines = [f'                  <option value="v{latest_ver}">v{latest_ver} (최신)</option>']
    for v in versions[1:]:
        opt_lines.append(f'                  <option value="v{v}">v{v}</option>')
    opt_lines.append('                  <option value="이전 구버전">이전 버전 (구버전)</option>')
    opt_lines.append('                  <option value="확인 전">확인 전 / 설치 전</option>')
    select_block = '<select id="wrAppVer" class="fb-input">\n' + "\n".join(opt_lines) + "\n                </select>"

    text, n_sel = re.subn(
        r'<select id="wrAppVer" class="fb-input">.*?</select>',
        select_block,
        text,
        count=1,
        flags=re.S,
    )
    if sp_ver:
        text = re.sub(
            r'(id="adminVerInput"[^>]*placeholder=")반영 버전 \(예: v[^")]+\)(")',
            rf"\g<1>반영 버전 (예: v{sp_ver})\2",
            text,
        )

    if n_sel and text != orig:
        with open(FEEDBACK_HTML_PATH, "w", encoding="utf-8") as f:
            f.write(text)
        print(f"[done] feedback.html version dropdown synced (latest v{latest_ver}, {len(versions)} versions).")
        return True
    return False


def main():
    os.makedirs(PKGS_DIR, exist_ok=True)
    os.makedirs(IMGS_DIR, exist_ok=True)
    os.makedirs(SRCS_DIR, exist_ok=True)
    os.makedirs(LICS_DIR, exist_ok=True)

    backup_index = None
    if os.path.isfile(INDEX_PATH):
        with open(INDEX_PATH, encoding="utf-8") as f:
            backup_index = f.read()

    index = load_index()
    index["format"] = 1
    index["name"] = "OpenIHU Korea (SPAppstore-KR)"
    index["discoverable"] = True

    ensure_local_korea_drive(index)
    disabled_ids = load_disabled_ids()
    updated_count = 0
    if "--skip-network" not in sys.argv:
        for cfg in UPSTREAM_REPOS:
            updated_count += sync_source(index, cfg, disabled_ids)

    # Normalize existing summaries to clean Korean one-liners
    for a in index.get("apps", []):
        aid = normalize_id(a.get("id"))
        if aid in KR_SUMMARIES:
            a["summary"] = KR_SUMMARIES[aid]

    # Sort: Sensus Play (IHU 3.2) first, Sensus Play (IHU 3.0) second, then alphabetical by name
    index["apps"].sort(key=lambda a: (0 if normalize_id(a.get("id")) == "0X000000EC" else 1 if normalize_id(a.get("id")) == "0X4F4900EC" else 2, str(a.get("name", "")).lower()))
    save_json(INDEX_PATH, index)

    # Run official repo-tool check
    rt = os.path.join(HERE, "repo-tool.py")
    if os.path.isfile(rt):
        r = subprocess.run([sys.executable, rt, "check", REPO], capture_output=True, text=True)
        print(r.stdout.strip())
        if r.returncode != 0:
            print("[error] repo-tool.py check failed, rolling back spappstore.json!", file=sys.stderr)
            print(r.stderr.strip(), file=sys.stderr)
            if backup_index is not None:
                with open(INDEX_PATH, "w", encoding="utf-8") as f:
                    f.write(backup_index)
            sys.exit(1)

    now_kst = datetime.now(KST).strftime("%Y-%m-%d %H:%M KST")
    skip_network = "--skip-network" in sys.argv
    prev_cat = {}
    if os.path.isfile(CATALOG_PATH):
        try:
            with open(CATALOG_PATH, encoding="utf-8") as f:
                loaded = json.load(f)
                if isinstance(loaded, dict):
                    prev_cat = loaded
        except Exception:
            prev_cat = {}

    if skip_network:
        store_rel = dict(prev_cat.get("upstreamStoreRelease")) if isinstance(prev_cat.get("upstreamStoreRelease"), dict) else {}
    else:
        store_rel = check_latest_store_release()

    core_components = build_core_components(index, store_rel, prev_cat, skip_network)
    kr_up_tag = core_components["homebrewKr"]["upstreamTag"]
    if kr_up_tag and parse_semver_tuple(kr_up_tag) > parse_semver_tuple(store_rel.get("tag")):
        store_rel["tag"] = kr_up_tag
        store_rel["url"] = f"https://github.com/aaayd/SPAppstore/releases/tag/{kr_up_tag}"

    catalog = {
        "repo": "tykim3493/SPAppstore-KR",
        "name": index["name"],
        "syncedAtKst": now_kst,
        "updatedAppsCount": updated_count,
        "upstreamStoreRelease": store_rel,
        "coreComponents": core_components,
        "apps": [
            {
                "id": a.get("id"),
                "name": a.get("name"),
                "version": a.get("version"),
                "versionCode": a.get("versionCode"),
                "summary": a.get("summary"),
                "author": a.get("author"),
                "ihu": a.get("ihu", ["3.2"]),
                "size": a.get("size", 0),
                "sha256Short": str(a.get("sha256", ""))[:12],
                "url": a.get("url"),
                "icon": a.get("icon", ""),
            }
            for a in index["apps"]
        ],
    }
    save_json(CATALOG_PATH, catalog)
    update_readme(core_components)
    update_feedback_html(core_components)
    print(f"[done] Sync complete at {now_kst}: {len(index['apps'])} apps ({updated_count} updated).")


if __name__ == "__main__":
    main()
