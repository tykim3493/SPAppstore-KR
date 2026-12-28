# Sensus Play (`tykim3493/SPAppstore-KR`)

볼보 SPA/CMA Sensus(IHU 3.0 / 3.1 / 3.2) 인포테인먼트 환경을 지원하는 한국어 Homebrew(`SPAppstore`) 소프트웨어 저장소입니다.

> [!NOTE]
> 본 저장소는 볼보자동차·Apple·Google과 제휴 관계가 없는 독립 오픈소스 프로젝트이며, 순정 펌웨어 및 OEM 바이너리를 포함하거나 배포하지 않습니다. 설치 및 운용에 관한 책임은 사용자에게 있으며, 차량 조작은 정차 상태에서 수행해 주십시오.

## 안내 페이지 및 배포 패키지
- **설치 안내 및 지원 차량 조회**: https://tykim3493.github.io/SPAppstore-KR/
- **최신 릴리즈**: https://github.com/tykim3493/SPAppstore-KR/releases/latest

## 구성 요소
1. **`Sensus Play` (`0x000000EC`, `v1.0.1`)**
   - 실시간 날씨·미세먼지·결빙 정보·세차 지수 제공 (Open-Meteo HTTPS 연동)
   - 주변 주유소(고급유/보통유/경유) 및 EV 충전소 조회 (오피넷 API 연동 / OpenStreetMap 대체 지원)
   - 차량 IHU 사양 및 CarPlay 호환성 읽기 전용 점검
   - 네트워크 연결 시 SHA-256 검증 기반 자동 업데이트 및 실패 시 롤백
   - 경량 서브셋 한글 폰트(`KoreaDriveKR.ttf`, NanumGothic SIL OFL) 내장
2. **`Homebrew KR` (`v1.2.0` Release)**
   - `tykim3493/SPAppstore-KR` 및 `aaayd/SPAppstore-Repo` 기본 저장소 등록
   - 차량 네트워크 연결 시 설치된 애플리케이션 자동 업데이트 (`Settings`에서 해제 가능)
   - `SPAppstore-KR/releases/latest` 기반 스토어 본체 버전 확인 및 갱신
3. **업스트림 패키지 동기화 (`tools/sync_upstream.py`)**
   - GitHub Actions(`.github/workflows/upstream-sync.yml`)에서 검증된 업스트림(`aaayd/SPAppstore-Repo`, `Zephyre195/lysviewv2.0`, `klusekP/CarPlayFull`) 패키지의 SHA-256 해시를 대조한 뒤 반영합니다.
   - `discoverable: true` 설정으로 순정 `Homebrew`의 Discover 탭에서 검색·등록할 수 있습니다.

## 유의 사항
- **`CarPlay Full` (`0x000000DB`)** 과 **`Lysview` (`0x000000B9`)** 는 동일한 CarPlay 메모리 영역을 사용하므로 중복 설치하지 마십시오.

## 라이선스 및 출처
- `Homebrew KR` / `Sensus Play`: **PolyForm Noncommercial License 1.0.0** (`LICENSE.md`, `licenses/koreadrive.txt`)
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
**Sensus Play (`tykim3493/SPAppstore-KR`)** is a non-commercial Homebrew (`SPAppstore`) repository providing Korean localization and automated upstream mirroring for Volvo SPA/CMA Sensus head units (IHU 3.0/3.1/3.2). Add `tykim3493/SPAppstore-KR` under Homebrew → Repositories or locate it in Discover.
