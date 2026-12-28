#!/usr/bin/env bash
set -euo pipefail

# Sensus Play (SPAppstore-KR) — macOS Volvo Sensus USB Preparation Script
# Compatible with macOS default /bin/bash 3.2 and `curl ... | bash` piped execution.

VBF_URL="${VBF_URL:-https://tykim3493.github.io/SPAppstore-KR/downloads/Homebrew_KR_install.vbf}"
VBF_NAME="Homebrew_KR_install.vbf"
TMP_VBF="$(mktemp -t sensusplay_XXXXXX.vbf)"
trap 'rm -f "$TMP_VBF"' EXIT

echo "================================================================"
echo "  Sensus Play — 볼보 Sensus 설치 USB 준비 스크립트 (macOS)"
echo "================================================================"
echo ""

if [[ "$(uname -s)" != "Darwin" ]]; then
  echo "[오류] 본 스크립트는 macOS 환경 전용입니다."
  exit 1
fi

echo "[1/4] 최신 설치 파일 다운로드 중..."
curl -fsSL "$VBF_URL" -o "$TMP_VBF"

if ! head -c 256 "$TMP_VBF" | grep -q "vbf_version"; then
  echo "[오류] 다운로드한 파일이 유효한 Volvo VBF 형식이 아닙니다."
  exit 1
fi
FILE_SIZE="$(wc -c < "$TMP_VBF" | tr -d '[:space:]')"
echo "      완료: $VBF_NAME (${FILE_SIZE} bytes, VBF 헤더 확인됨)"
echo ""

inspect_disk() {
  local did="$1"
  D_INFO="$(diskutil info "/dev/$did" 2>/dev/null || true)"
  D_SIZE="$(echo "$D_INFO" | awk -F: '/Disk Size:/ {sub(/^[ \t]+/, "", $2); sub(/ \(.*$/, "", $2); print $2; exit}')"
  D_BYTES="$(echo "$D_INFO" | sed -n 's/.*(\([0-9]*\) Bytes).*/\1/p' | head -1)"
  D_MEDIA="$(echo "$D_INFO" | awk -F: '/Device \/ Media Name:/ {sub(/^[ \t]+/, "", $2); print $2; exit}')"
  D_SCHEME_RAW="$(echo "$D_INFO" | awk -F: '/Content \(IOContent\):/ {sub(/^[ \t]+/, "", $2); print $2; exit}')"
  D_SCHEME="$D_SCHEME_RAW"
  case "$D_SCHEME_RAW" in
    FDisk_partition_scheme) D_SCHEME="MBR" ;;
    GUID_partition_scheme)  D_SCHEME="GUID" ;;
  esac

  D_MOUNT=""
  D_VOL=""
  D_FS=""
  D_IS_FAT32_MBR=0

  local part_ids
  part_ids="$(diskutil list "/dev/$did" 2>/dev/null | awk '{print $NF}' | grep -E "^${did}s[0-9]+$" || true)"
  local p pinfo mp
  for p in $part_ids; do
    pinfo="$(diskutil info "/dev/$p" 2>/dev/null || true)"
    mp="$(echo "$pinfo" | awk -F: '/Mount Point:/ {sub(/^[ \t]+/, "", $2); print $2; exit}')"
    if [[ -n "$mp" && "$mp" == /Volumes/* && -d "$mp" ]]; then
      D_MOUNT="$mp"
      D_VOL="$(echo "$pinfo" | awk -F: '/Volume Name:/ {sub(/^[ \t]+/, "", $2); print $2; exit}')"
      D_FS="$(echo "$pinfo" | awk -F: '/File System Personality:/ {sub(/^[ \t]+/, "", $2); print $2; exit}')"
      if [[ -z "$D_FS" ]]; then
        D_FS="$(echo "$pinfo" | awk -F: '/Type \(Bundle\):/ {sub(/^[ \t]+/, "", $2); print $2; exit}')"
      fi
      break
    fi
  done

  if [[ "$D_SCHEME_RAW" == "FDisk_partition_scheme" && -n "$D_MOUNT" ]]; then
    if echo "$D_FS" | grep -qi "FAT" && ! echo "$D_FS" | grep -qi "ExFAT"; then
      D_IS_FAT32_MBR=1
    fi
  fi
}

echo "[2/4] 연결된 외장 USB 드라이브 확인 중..."
EXT_RAW="$(diskutil list external physical 2>/dev/null || true)"
EXT_IDS="$(echo "$EXT_RAW" | awk '/^\/dev\/disk[0-9]+ \(external/ {d=$1; sub("^/dev/","",d); print d}')"

EXT_DISKS=()
for d in $EXT_IDS; do
  EXT_DISKS+=("$d")
done

COUNT="${#EXT_DISKS[@]}"
if [[ "$COUNT" -eq 0 ]]; then
  echo "[안내] 연결된 외장 USB 드라이브가 없습니다."
  echo "      외장 USB 드라이브를 연결한 뒤 다시 실행해 주십시오."
  exit 1
fi

i=0
while [[ "$i" -lt "$COUNT" ]]; do
  d="${EXT_DISKS[$i]}"
  inspect_disk "$d"
  num=$((i + 1))
  label="${D_VOL:-${D_MEDIA:-이름 없음}}"
  fs_label="${D_FS:-미마운트}"
  tag=""
  if [[ "$D_IS_FAT32_MBR" -eq 1 ]]; then
    tag=" [호환 규격]"
  fi
  echo "  [$num] $label — ${D_SIZE:-용량 미상} (/dev/$d, $fs_label · ${D_SCHEME:-알 수 없음})$tag"
  i=$((i + 1))
done
echo ""

DISK_ID=""
RAW_INPUT=""
if [[ "$COUNT" -eq 1 ]]; then
  ONLY_ID="${EXT_DISKS[0]}"
  inspect_disk "$ONLY_ID"
  ONLY_LABEL="${D_VOL:-${D_MEDIA:-$ONLY_ID}}"
  read -r -p "위 USB 드라이브([1] $ONLY_LABEL, ${D_SIZE:-용량 미상})를 사용하시겠습니까? [Y/n]: " RAW_INPUT < /dev/tty
  CLEAN_IN="$(echo "$RAW_INPUT" | tr -d '[:space:]')"
  CLEAN_LOW="$(echo "$CLEAN_IN" | tr '[:upper:]' '[:lower:]')"
  if [[ -z "$CLEAN_IN" || "$CLEAN_LOW" == "y" || "$CLEAN_LOW" == "yes" || "$CLEAN_IN" == "1" || "$CLEAN_LOW" == "$ONLY_ID" || "$CLEAN_LOW" == "/dev/$ONLY_ID" ]]; then
    DISK_ID="$ONLY_ID"
  elif echo "$CLEAN_LOW" | grep -qE "^(/dev/)?${ONLY_ID}s[0-9]+$"; then
    DISK_ID="$ONLY_ID"
  elif [[ "$CLEAN_LOW" == "n" || "$CLEAN_LOW" == "no" || "$CLEAN_LOW" == "q" ]]; then
    echo "취소되었습니다."
    exit 0
  else
    DISK_ID="${CLEAN_LOW#/dev/}"
    DISK_ID="$(echo "$DISK_ID" | sed -E 's/^(disk[0-9]+)s[0-9]+$/\1/')"
  fi
else
  read -r -p "사용할 USB 번호를 입력해 주십시오 (1~${COUNT}, 취소는 Enter): " RAW_INPUT < /dev/tty
  CLEAN_IN="$(echo "$RAW_INPUT" | tr -d '[:space:]')"
  if [[ -z "$CLEAN_IN" ]]; then
    echo "취소되었습니다."
    exit 0
  fi
  if echo "$CLEAN_IN" | grep -qE '^[0-9]+$'; then
    if [[ "$CLEAN_IN" -ge 1 && "$CLEAN_IN" -le "$COUNT" ]]; then
      idx=$((CLEAN_IN - 1))
      DISK_ID="${EXT_DISKS[$idx]}"
    else
      echo "[오류] 목록 번호(1~${COUNT}) 범위 내에서 입력해 주십시오."
      exit 1
    fi
  else
    DISK_ID="$(echo "$CLEAN_IN" | tr '[:upper:]' '[:lower:]')"
    DISK_ID="${DISK_ID#/dev/}"
    DISK_ID="$(echo "$DISK_ID" | sed -E 's/^(disk[0-9]+)s[0-9]+$/\1/')"
  fi
fi

if ! echo "$DISK_ID" | grep -qE '^disk[0-9]+$'; then
  echo "[오류] 올바른 선택이 아닙니다. 목록 번호(1~${COUNT}) 또는 디스크 ID(예: ${EXT_DISKS[0]})를 입력해 주십시오."
  exit 1
fi

# Strictly reject internal / virtual disks
INFO="$(diskutil info "/dev/$DISK_ID" 2>/dev/null || true)"
if [[ -z "$INFO" ]]; then
  echo "[오류] /dev/$DISK_ID 정보를 찾을 수 없습니다."
  exit 1
fi
if echo "$INFO" | grep -qi "Device Location:.*Internal"; then
  echo "[안전 차단] 내장 디스크(/dev/$DISK_ID)는 절대 선택할 수 없습니다."
  echo "            감지된 외장 USB 드라이브: ${EXT_DISKS[*]}"
  exit 1
fi
if echo "$INFO" | grep -qi "Virtual:.*Yes"; then
  echo "[안전 차단] 가상 디스크(/dev/$DISK_ID)는 선택할 수 없습니다."
  exit 1
fi

inspect_disk "$DISK_ID"
echo ""
echo "선택된 장치: ${D_VOL:-${D_MEDIA:-이름 없음}} — ${D_SIZE:-용량 미상} (/dev/$DISK_ID, ${D_FS:-미마운트} · ${D_SCHEME:-알 수 없음})"

# Extra warning for large external SSDs/HDDs (> 128 GB)
if [[ -n "$D_BYTES" && "$D_BYTES" -gt 137438953472 ]]; then
  echo ""
  echo "[경고] 128GB 초과 대용량 외장 드라이브(SSD/HDD)로 감지되었습니다."
  read -r -p "계속 진행하려면 'SSD확인'을 입력해 주십시오: " SSD_CONFIRM < /dev/tty
  if [[ "$SSD_CONFIRM" != "SSD확인" ]]; then
    echo "안전하게 취소되었습니다."
    exit 0
  fi
fi

MODE=""
MOUNT_PATH=""
echo ""
if [[ "$D_IS_FAT32_MBR" -eq 1 ]]; then
  echo "현재 USB는 이미 호환 규격(FAT32 · MBR, 경로: $D_MOUNT)입니다."
  echo "  [1] 포맷 없이 설치 파일 전송 및 숨김파일(._*) 정리만 수행 [권장 — Enter]"
  echo "  [2] FAT32(MBR) 전체 재포맷 후 설치 파일 전송 (기존 데이터 초기화)"
  read -r -p "선택 [1/2]: " RAW_MODE < /dev/tty
  M_CLEAN="$(echo "$RAW_MODE" | tr -d '[:space:]')"
  if [[ -z "$M_CLEAN" || "$M_CLEAN" == "1" ]]; then
    MODE="copy_only"
  elif [[ "$M_CLEAN" == "2" ]]; then
    MODE="format"
  else
    echo "취소되었습니다."
    exit 0
  fi
else
  echo "작업을 선택해 주십시오:"
  echo "  [1] FAT32(MBR) 규격 포맷 후 설치 파일 전송 [권장 — 기존 데이터 초기화]"
  echo "  [2] 포맷 없이 현재 볼륨에 설치 파일 전송 및 숨김파일(._*) 정리"
  read -r -p "선택 [1/2]: " RAW_MODE < /dev/tty
  M_CLEAN="$(echo "$RAW_MODE" | tr -d '[:space:]')"
  if [[ "$M_CLEAN" == "1" ]]; then
    MODE="format"
  elif [[ "$M_CLEAN" == "2" ]]; then
    MODE="copy_only"
  else
    echo "취소되었습니다."
    exit 0
  fi
fi

if [[ "$MODE" == "format" ]]; then
  echo ""
  echo "[주의] /dev/$DISK_ID 안의 모든 데이터가 삭제되고 FAT32(MBR)로 초기화됩니다."
  read -r -p "진행하려면 대문자 YES 를 입력해 주십시오: " CONFIRM < /dev/tty
  if [[ "$CONFIRM" != "YES" ]]; then
    echo "취소되었습니다."
    exit 0
  fi
  echo ""
  echo "[3/4] FAT32(MBR) 규격 포맷 진행 중..."
  diskutil eraseDisk FAT32 VOLVO MBRFormat "/dev/$DISK_ID"
  MOUNT_PATH="/Volumes/VOLVO"
else
  if [[ -n "$D_MOUNT" && -d "$D_MOUNT" ]]; then
    MOUNT_PATH="$D_MOUNT"
  else
    echo ""
    echo "현재 마운트된 볼륨 목록:"
    ls -1 /Volumes
    read -r -p "USB 볼륨 이름을 입력해 주십시오: " VOL_NAME < /dev/tty
    MOUNT_PATH="/Volumes/$VOL_NAME"
  fi
  if [[ ! -d "$MOUNT_PATH" ]]; then
    echo "[오류] $MOUNT_PATH 경로가 존재하지 않습니다."
    exit 1
  fi
  if [[ "$MOUNT_PATH" == "/Volumes/Macintosh HD" || "$MOUNT_PATH" == "/Volumes/Data" ]]; then
    echo "[안전 차단] 시스템 볼륨은 선택할 수 없습니다."
    exit 1
  fi
  echo ""
  echo "[3/4] 기존 .vbf 파일 및 macOS 숨김파일 정리 중 ($MOUNT_PATH)..."
  rm -f "$MOUNT_PATH"/*.vbf 2>/dev/null || true
fi

echo ""
echo "[4/4] $VBF_NAME 전송 및 macOS 숨김파일(._*) 정리 중..."
cp -f "$TMP_VBF" "$MOUNT_PATH/$VBF_NAME"
mdutil -i off "$MOUNT_PATH" >/dev/null 2>&1 || true
dot_clean -m "$MOUNT_PATH" >/dev/null 2>&1 || true
rm -rf "$MOUNT_PATH"/.DS_Store "$MOUNT_PATH"/._* "$MOUNT_PATH"/.Spotlight-V100 "$MOUNT_PATH"/.fseventsd "$MOUNT_PATH"/.Trashes 2>/dev/null || true
sync

DST_SIZE="$(wc -c < "$MOUNT_PATH/$VBF_NAME" | tr -d '[:space:]')"
if [[ "$DST_SIZE" != "$FILE_SIZE" ]]; then
  echo "[오류] 파일 크기 불일치 (원본 $FILE_SIZE / 복사본 $DST_SIZE). 다시 시도해 주십시오."
  exit 1
fi

echo ""
echo "================================================================"
echo "  설치 USB 미디어 준비 완료"
echo "  경로: $MOUNT_PATH/$VBF_NAME (${DST_SIZE} bytes)"
echo "================================================================"
echo "센터 콘솔 내부의 흰색 테두리 USB 포트에 연결해 주십시오."
echo ""
read -r -p "USB 드라이브를 안전하게 제거하시겠습니까? [Y/n]: " EJECT_ANS < /dev/tty
E_CLEAN="$(echo "$EJECT_ANS" | tr -d '[:space:]')"
if [[ -z "$E_CLEAN" || "$E_CLEAN" == "y" || "$E_CLEAN" == "Y" ]]; then
  diskutil eject "/dev/$DISK_ID" && echo "USB가 안전하게 제거되었습니다."
fi
