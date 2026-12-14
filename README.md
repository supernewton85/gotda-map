# gotda-map — 같은 자리, 다른 기억

지금 서 있는 자리에 예전엔 무엇이 있었는지, **시대와 연도로 거슬러 보는 유적 지도**입니다.
[gotda.co.kr](https://gotda.co.kr)에서 돌아가는 지도의 뼈대를 따로 떼어 공개한 저장소입니다.

- 시대 묶음(선사·삼국·고려·조선·한말·일제·현대)으로 걸러 보기
- 연도 막대를 움직이면 그 해에 서 있던 곳만 진하게, 아직 없거나 이미 사라진 곳은 흐리게
- 사라진 곳(소실)은 점선 테두리 핀
- 유적마다 검색엔진이 읽는 서버 렌더 페이지(`/s/<id>`, schema.org JSON-LD 포함)
- 반경 검색 API

외부 API 키가 필요 없습니다. 지도는 [Leaflet](https://leafletjs.com) + OpenStreetMap, 서버는 Cloudflare Workers입니다.

> 이 저장소에는 **예시 유적 10곳**만 들어 있습니다. gotda.co.kr의 실제 유적 데이터는 공개하지 않습니다.
> 자기 데이터를 `public/data/sites.json`에 같은 형식으로 넣으면 바로 쓸 수 있습니다. 형식은 [docs/DATA_SCHEMA.md](docs/DATA_SCHEMA.md).

## 실행

```bash
npm install
npm run dev        # http://localhost:8787
npm test           # 단위·Worker 테스트 (Node 20+)
npm run validate   # 데이터 검사
npm run deploy     # 데이터 검사 후 Cloudflare에 배포
```

## 구조

```
public/
  index.html, style.css
  js/eras.js      시대 정의·색 (브라우저와 Worker가 같이 씀)
  js/sites.js     거르기·연도·거리 계산 같은 순수 함수
  js/app.js       지도 화면
  data/sites.json 예시 데이터
src/
  worker.js       /api/sites, /api/nearby, /s/<id>
  render.js       유적 페이지 HTML·JSON-LD
scripts/validate.mjs  데이터 검사 (id 중복, 좌표 뒤바뀜, 연도 앞뒤, 상태와 연도 불일치 …)
test/             node:test
```

## API

| 경로 | 설명 |
|---|---|
| `GET /api/sites?groups=조선,현대&year=1900` | 시대 묶음·연도로 거른 목록 |
| `GET /api/nearby?lat=37.57&lng=126.98&r=1000` | 반경(미터, 최대 20km) 안 유적, 가까운 순 |
| `GET /s/<id>` | 유적 한 곳의 HTML 페이지 |

## 기여

버그 제보, 시대 구분 의견, 기능 제안 모두 이슈로 남겨 주세요. PR을 보낼 때는 `npm test`가 통과해야 합니다.

## 라이선스

코드: MIT. 예시 데이터의 설명문은 이 저장소에서 직접 쓴 것이고, 사실 출처는 각 항목의 `sources`에 적었습니다.

---

**English.** A time-travel map of historical sites in Korea: filter by era, scrub a year slider to see what stood where, and get server-rendered, SEO-friendly pages per site. Cloudflare Workers + Leaflet, no API keys. Ships with 10 sample sites; bring your own data in the documented schema.
