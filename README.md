# OpenIHU Korea (`tykim3493/SPAppstore-KR`)

볼보 SPA/CMA 센서스(Sensus, IHU 3.0 / 3.1 / 3.2)를 위한 **한국 전용 Homebrew 저장소 및 무인 자동 업데이트 배포판**입니다.

> [!CAUTION]
> 비공식 커뮤니티 오픈소스 소프트웨어입니다. 볼보자동차·Apple·Google과 무관하며, 순정 펌웨어나 OEM 바이너리는 일체 포함·배포하지 않습니다. 모든 설치 및 사용 책임은 사용자 본인에게 있으며, 차량 조작은 반드시 정차 상태에서 진행하세요.

## 웹 가이드 & 브라우저 VBF 무결성 검사기
- **3분 USB 설치 가이드 & IHU 판별기**: https://tykim3493.github.io/SPAppstore-KR/
- **최신 릴리즈 다운로드**: https://github.com/tykim3493/SPAppstore-KR/releases/latest

## 포함 사항
1. **`Korea Drive` (`0x000000EC`, `v1.0.0`)** — 한국형 올인원 플래그십 앱
   - 실시간 날씨 · 초미세먼지(PM2.5/PM10) · 결빙(블랙아이스) 경고 · 세차 지수 (무키 Open-Meteo HTTPS)
   - 한국 주유소(고급유/보통유/경유) · EV 충전소 검색 (오피넷 실시간 유가 키 연동 + 무키 OpenStreetMap 폴백) 및 볼보 순정 내비 목적지 전송
   - 차량 IHU 진단 & 한국 정발 CarPlay 바이너리(`DiPO.exe`) 읽기 전용 호환성 판별 + USB 리포트 내보내기
   - 인터넷 연결 시 백그라운드 SHA-256 검증 자동 업데이트 & 3회 실패 시 자동 롤백
   - 경량 서브셋 한글 폰트(`KoreaDriveKR.ttf`, NanumGothic SIL OFL) 내장
2. **`Homebrew KR` (`v1.2.0` Release 에셋)**
   - `tykim3493/SPAppstore-KR` + `aaayd/SPAppstore-Repo` 기본 탑재
   - 차량 인터넷 연결 시 설치된 모든 앱을 자동으로 순차 업데이트(`autoUpdate` 기본 ON, Settings에서 해제 가능)
   - `update-repo.txt`가 `SPAppstore-KR/releases/latest`를 가리켜 스토어 자체도 자동 유지보수
3. **해외 검증 오픈소스 자동 미러링 (`tools/sync_upstream.py`)**
   - GitHub Actions(`.github/workflows/upstream-sync.yml`)가 6시간마다 업스트림(`aaayd/SPAppstore-Repo`, `klusekP/CarPlayFull`)의 최신 검증 패키지를 SHA-256 대조 후 자동 반영합니다.
   - `discoverable: true` 설정으로 순정 `Homebrew`의 **Discover** 탭에서도 바로 검색·추가할 수 있습니다.

## 주의사항 (충돌 방지)
- **`CarPlay Full` (`0x000000DB`)** 과 **`Lysview` (`0x000000B9`)** 는 같은 CarPlay 메모리 영역을 사용하므로 **둘 중 하나만 설치**하세요.

## 라이선스 및 출처
- `Homebrew KR` / `Korea Drive`: **PolyForm Noncommercial License 1.0.0** (`LICENSE.md`, `licenses/koreadrive.txt`)
  - Required Notice: Copyright (c) 2026 aaayd (https://github.com/aaayd)
  - Required Notice: Copyright (c) 2026 nis057489
  - Required Notice: Copyright (c) 2026 tykim3493
- `Android Auto+`: GPL-3.0 (`licenses/androidautoplus.txt`, `sources/AndroidAutoPlus-3.3.0.zip`)
- `CarPlay Full`: GPL-2.0 (`licenses/carplayfull.txt`, `sources/CarPlayFull-0.1.4-src.zip`)
- `VPN`: `licenses/vpn.txt`, `sources/VPN-0.1.1.zip`
- `NanumGothic` subset: SIL OFL 1.1 (`licenses/nanumgothic-ofl.txt`)
- `OpenIHU SDK` / `BearSSL`: MIT

---

### English Summary
**OpenIHU Korea (`tykim3493/SPAppstore-KR`)** is a non-commercial, auto-synced community Homebrew (`SPAppstore`) repository for Volvo SPA/CMA Sensus head units (IHU 3.0/3.1/3.2). Add `tykim3493/SPAppstore-KR` in Homebrew → Repositories (or find it in Discover).
