#!/usr/bin/env bash
set -euo pipefail

# OpenIHU Korea (SPAppstore-KR) — macOS Volvo Sensus USB Auto-Installer
# Solves ExFAT / GPT / macOS ._* hidden file invisibility issues on Volvo Sensus IHU.

VBF_URL="${VBF_URL:-https://tykim3493.github.io/SPAppstore-KR/downloads/Homebrew_KR_install.vbf}"
VBF_NAME="Homebrew_KR_install.vbf"
TMP_VBF="$(mktemp -t homebrew_kr_XXXXXX.vbf)"
trap 'rm -f "$TMP_VBF"' EXIT

echo "================================================================"
echo "  OpenIHU Korea — 볼보 Sensus 설치 USB 자동 제작 도구 (macOS)"
echo "================================================================"
echo ""

if [[ "$(uname -s)" != "Darwin" ]]; then
  echo "[오류] 이 스크립트는 macOS(맥북/맥미니) 전용입니다."
  exit 1
fi

echo "[1/4] 최신 설치 파일 다운로드 중..."
curl -fsSL "$VBF_URL" -o "$TMP_VBF"

if ! head -c 256 "$TMP_VBF" | grep -q "vbf_version"; then
  echo "[오류] 다운로드한 파일이 유효한 Volvo VBF 형식이 아닙니다."
  exit 1
fi
FILE_SIZE=$(wc -c < "$TMP_VBF" | tr -d ' ')
echo "      완료: $VBF_NAME (${FILE_SIZE} bytes, VBF 헤더 확인됨)"
echo ""

echo "[2/4] 연결된 외장 USB 드라이브 확인 중..."
EXT_LIST="$(diskutil list external physical || true)"
if [[ -z "$EXT_LIST" ]]; then
  echo "[안내] 연결된 외장 USB 드라이브가 없습니다."
  echo "      USB 메모리를 맥북에 꽂은 뒤 다시 실행해 주세요."
  exit 1
fi

echo "$EXT_LIST"
echo ""

read -r -p "사용할 외장 디스크 번호를 입력하세요 (예: disk2, 취소는 Enter): " DISK_ID < /dev/tty
if [[ -z "$DISK_ID" ]]; then
  echo "취소되었습니다."
  exit 0
fi

DISK_ID="${DISK_ID#/dev/}"
if [[ ! "$DISK_ID" =~ ^disk[0-9]+$ ]]; then
  echo "[오류] 올바른 디스크 형식이 아닙니다 (예: disk2)."
  exit 1
fi

# Strictly reject internal / synthesized disks
INFO="$(diskutil info "/dev/$DISK_ID" 2>/dev/null || true)"
if [[ -z "$INFO" ]]; then
  echo "[오류] /dev/$DISK_ID 정보를 찾을 수 없습니다."
  exit 1
fi
if echo "$INFO" | grep -qi "Device Location:.*Internal"; then
  echo "[안전 차단] 내장 디스크(/dev/$DISK_ID)는 절대 선택할 수 없습니다."
  exit 1
fi
if echo "$INFO" | grep -qi "Virtual:.*Yes"; then
  echo "[안전 차단] 가상 디스크(/dev/$DISK_ID)는 선택할 수 없습니다."
  exit 1
fi

SIZE_STR="$(echo "$INFO" | awk -F: '/Disk Size:/ {sub(/^[ \t]+/, "", $2); print $2; exit}')"
MEDIA_NAME="$(echo "$INFO" | awk -F: '/Device \/ Media Name:/ {sub(/^[ \t]+/, "", $2); print $2; exit}')"
echo ""
echo "선택된 장치: /dev/$DISK_ID — $MEDIA_NAME ($SIZE_STR)"

# Extra warning for large external SSDs/HDDs (> 128 GB)
SIZE_BYTES="$(echo "$INFO" | sed -n 's/.*(\([0-9]*\) Bytes).*/\1/p' | head -1)"
if [[ -n "$SIZE_BYTES" && "$SIZE_BYTES" -gt 137438953472 ]]; then
  echo ""
  echo "[경고] 128GB 초과 대용량 외장 드라이브(SSD/HDD)로 감지되었습니다!"
  read -r -p "정말 이 장치를 사용하려면 'SSD확인'이라고 입력하세요: " SSD_CONFIRM < /dev/tty
  if [[ "$SSD_CONFIRM" != "SSD확인" ]]; then
    echo "안전하게 취소되었습니다."
    exit 0
  fi
fi

echo ""
echo "작업을 선택하세요:"
echo "  1) 볼보 표준 포맷(FAT32 + MBR) 후 자동 설치 [권장 — 안 보임 문제 100% 해결]"
echo "  2) 포맷 없이 기존 FAT32 USB에 파일만 설치 + 숨김파일(._*) 청소"
read -r -p "선택 (1 또는 2): " MODE < /dev/tty

MOUNT_PATH=""
if [[ "$MODE" == "1" ]]; then
  echo ""
  echo "[주의] /dev/$DISK_ID 안의 모든 데이터가 삭제되고 FAT32(MBR)로 포맷됩니다."
  read -r -p "진행하려면 YES 를 입력하세요: " CONFIRM < /dev/tty
  if [[ "$CONFIRM" != "YES" ]]; then
    echo "취소되었습니다."
    exit 0
  fi
  echo ""
  echo "[3/4] FAT32 + MBR 볼보 표준 포맷 진행 중..."
  diskutil eraseDisk FAT32 VOLVO MBRFormat "/dev/$DISK_ID"
  MOUNT_PATH="/Volumes/VOLVO"
elif [[ "$MODE" == "2" ]]; then
  echo ""
  diskutil list "/dev/$DISK_ID"
  MOUNT_PATH="$(diskutil info -plist "/dev/$DISK_ID" >/dev/null && ls -1 /Volumes | head -1 || true)"
  echo ""
  echo "현재 마운트된 볼륨 목록:"
  ls -1 /Volumes
  read -r -p "USB 볼륨 이름을 입력하세요 (예: VOLVO 또는 UNTITLED): " VOL_NAME < /dev/tty
  MOUNT_PATH="/Volumes/$VOL_NAME"
  if [[ ! -d "$MOUNT_PATH" ]]; then
    echo "[오류] $MOUNT_PATH 경로가 존재하지 않습니다."
    exit 1
  fi
  if [[ "$VOL_NAME" == "Macintosh HD" || "$VOL_NAME" == "Data" ]]; then
    echo "[안전 차단] 시스템 볼륨은 선택할 수 없습니다."
    exit 1
  fi
  echo "[3/4] 기존 .vbf 파일 및 맥 숨김파일 정리 중..."
  rm -f "$MOUNT_PATH"/*.vbf 2>/dev/null || true
else
  echo "취소되었습니다."
  exit 0
fi

echo ""
echo "[4/4] $VBF_NAME 복사 및 맥 숨김파일(._*) 완전 제거 중..."
cp -f "$TMP_VBF" "$MOUNT_PATH/$VBF_NAME"
mdutil -i off "$MOUNT_PATH" >/dev/null 2>&1 || true
dot_clean -m "$MOUNT_PATH" >/dev/null 2>&1 || true
rm -rf "$MOUNT_PATH"/.DS_Store "$MOUNT_PATH"/._* "$MOUNT_PATH"/.Spotlight-V100 "$MOUNT_PATH"/.fseventsd "$MOUNT_PATH"/.Trashes 2>/dev/null || true
sync

DST_SIZE=$(wc -c < "$MOUNT_PATH/$VBF_NAME" | tr -d ' ')
if [[ "$DST_SIZE" != "$FILE_SIZE" ]]; then
  echo "[오류] 파일 크기 불일치 (원본 $FILE_SIZE / 복사본 $DST_SIZE). 다시 시도해 주세요."
  exit 1
fi

echo ""
echo "================================================================"
echo "  설치 USB 제작 완료!"
echo "  경로: $MOUNT_PATH/$VBF_NAME (${DST_SIZE} bytes)"
echo "================================================================"
echo "이제 USB를 볼보 콘솔 안 '흰색 테두리' USB 포트에 꽂으세요."
echo ""
read -r -p "USB를 지금 안전하게 꺼낼까요? (Y/n): " EJECT_ANS < /dev/tty
if [[ "${EJECT_ANS:-Y}" =~ ^[Yy]$ ]]; then
  diskutil eject "/dev/$DISK_ID" && echo "USB가 안전하게 제거되었습니다."
fi
