# 서울 지하철 실시간 도착 정보

![Seoul Subway App Screenshot](https://github.com/user-attachments/assets/a92054b8-021c-43ba-b21e-6f94922d413d)

### Production Build

```bash
npm run build
npm start
```

## API Endpoint

### 웹 API

#### Arrived Info

- **URL**: `POST /api/subway-arrival`
- **Content-Type**: `application/json`

**Request Example:**

```json
{
  "line": "2호선",
  "station": "강남"
}
```

**Response:**

```json
{
  "result": [
    {
      "direction": "외선순환 - 잠실나루",
      "arrival": "2분 후 도착",
      "barvlDt": "120",
      "updnLine": "외선순환",
      "trainLineNm": "성수행",
      "statnNm": "잠실나루",
      "recptnDt": "2024-01-15 14:30:25"
    }
  ],
  "message": "도착 정보 조회 성공",
  "station": "강남",
  "line": "2호선",
  "timestamp": "2024-01-15T14:30:25.123Z"
}
```

## Support

- **1호선**: 서울역, 종로3가, 동대문 등
- **2호선**: 강남, 홍대입구, 신촌, 잠실 등
- **3호선**: 압구정, 신사, 고속터미널 등
- **4호선**: 명동, 회현, 서울역 등
- **5호선**: 여의도, 마포, 공덕 등
- **6호선**: 합정, 상수, 디지털미디어시티 등
- **7호선**: 강남구청, 논현, 건대입구 등
- **8호선**: 잠실, 석촌, 송파 등
- **9호선**: 김포공항, 여의도, 노량진 등

## Structure

```
scheck/
├── app/                   # Next.js App Router
│   ├── api/              # API Routes
│   │   └── subway-arrival/
│   │       └── route.ts  # 지하철 API 엔드포인트
│   ├── globals.css       # 전역 스타일
│   ├── layout.tsx        # 루트 레이아웃
│   └── page.tsx          # 메인 페이지
├── public/               # 정적 파일
│   └── manifest.json     # PWA 매니페스트
├── mcp-server.js         # MCP 서버 (선택사항)
├── mcp-http-server.js    # HTTP MCP 서버 (선택사항)
├── package.json          # 프로젝트 설정
├── tsconfig.json         # TypeScript 설정
└── README.md            # 프로젝트 문서
```

## ERR

- **400**: 잘못된 요청 (매개변수 누락)
- **404**: 도착 정보를 찾을 수 없음
- **500**: 서버 오류 또는 API 호출 실패
