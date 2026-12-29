# Sensus Play (`tykim3493/SPAppstore-KR`)

볼보 SPA/CMA Sensus(IHU 3.0 / 3.1 / 3.2) 인포테인먼트 환경을 지원하는 한국어 Homebrew(`SPAppstore`) 소프트웨어 저장소입니다.

> [!NOTE]
> 본 저장소는 볼보자동차·Apple·Google과 제휴 관계가 없는 독립 오픈소스 프로젝트이며, 순정 펌웨어 및 OEM 바이너리를 포함하거나 배포하지 않습니다. 설치 및 운용에 관한 책임은 사용자에게 있으며, 차량 조작은 정차 상태에서 수행해 주십시오.

## 안내 페이지 및 배포 패키지
- **설치 안내 및 지원 차량 조회**: https://tykim3493.github.io/SPAppstore-KR/
- **최신 릴리즈**: https://github.com/tykim3493/SPAppstore-KR/releases/latest

## 구성 요소
1. **`Sensus Play` (`0x000000EC`, `v2.0.0`)**
   - `Lysview 2.0.2` (GPL-2.0) 기반 한국화 통합 대시보드: 9인치 전체화면 CarPlay(`748×856 · 60fps`), Android Auto(`Auto.exe`, GPL-3.0), 12.3인치 계기판 실시간 지도 및 주행정보 연동
   - 연결 기기에 따른 `CarPlay` ↔ `Android Auto` 메인 카드 자동 전환, 토스·애플 글라스모피즘 UI, 주야간 테마 및 5색 포인트 지원
   - 실시간 날씨·초미세먼지(Open-Meteo HTTPS), 주변 주유소(OpenStreetMap Overpass), 한국형 내장 브라우저(네이버·다음·뉴스·볼보 커뮤니티) 및 8대 주요 도시 원탭 선택
   - 서브셋 한글 폰트(`SensusPlayKR.ttf`, NanumGothic SIL OFL 1.1) 내장, 전체 소스 공개(`sources/KoreaDrive-2.0.0.zip`)
2. **`Homebrew KR` (`v1.2.0` Release)**
   - `tykim3493/SPAppstore-KR` 및 `aaayd/SPAppstore-Repo` 기본 저장소 등록
   - 차량 네트워크 연결 시 설치된 애플리케이션 자동 업데이트 (`Settings`에서 해제 가능)
   - `SPAppstore-KR/releases/latest` 기반 스토어 본체 버전 확인 및 갱신
3. **업스트림 패키지 동기화 (`tools/sync_upstream.py`)**
   - GitHub Actions(`.github/workflows/upstream-sync.yml`)에서 검증된 업스트림(`aaayd/SPAppstore-Repo`, `Zephyre195/lysviewv2.0`, `klusekP/CarPlayFull`) 패키지의 SHA-256 해시를 대조한 뒤 반영합니다.
   - `discoverable: true` 설정으로 순정 `Homebrew`의 Discover 탭에서 검색·등록할 수 있습니다.

## 유의 사항
- **`Sensus Play` (`0x000000EC`, v2.0.0+)**, **`CarPlay Full` (`0x000000DB`)**, **`Lysview` (`0x000000B9`)** 는 동일한 CarPlay 메모리 영역을 사용하므로 **반드시 1개만** 설치해 사용하십시오.

## 라이선스 및 상표 보호 고지
- **상표 및 브랜드 사용 제한 (Trademark Reservation)**: 코드가 GPL-2.0/PolyForm Noncommercial 라이선스로 공개되어 있더라도 **`SENSUS PLAY`**, **`센서스 플레이`**, 토르의 망치 워드마크·아이콘 및 **`OpenIHU Korea` 공식 배포 채널 인증 배지**는 라이선스 허여 대상이 아닌 `tykim3493 / Pinkpaper`의 고유 브랜드 자산입니다. 포크(Fork) 및 수정본을 재배포할 경우 반드시 위 명칭·로고·공식 채널 표기를 제거하고 비공식 수정본임을 명시해야 합니다.
- `Sensus Play v2.2.2`: **GPL-2.0** (`sources/KoreaDrive-2.2.2.zip`, `Lysview 2.0.2` 기반 / `SPAuto.exe` GPL-3.0)
- `Sensus Play (IHU 3.0) v2.2.2`: **GPL-2.0** (`sources/SensusPlay-IHU30-2.2.2.zip`, `Lysview ihu30` + `SPAuto30.exe` GPL-3.0)
- `Sensus Play (IHU 3.0) v0.2.0`: **GPL-2.0** (`sources/SensusPlay-IHU30-0.2.0.zip`, `Zephyre195/lysviewv2.0/ihu30` · `kaamo5` 기반 / FFmpeg LGPL-2.1+)
- `Homebrew KR`: **PolyForm Noncommercial License 1.0.0** (`LICENSE.md`)
  - Required Notice: Copyright (c) 2026 aaayd (https://github.com/aaayd)
  - Required Notice: Copyright (c) 2026 Zephyre195 (https://github.com/Zephyre195)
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
