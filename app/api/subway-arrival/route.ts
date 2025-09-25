import { NextRequest, NextResponse } from "next/server";

// 도착 시간 포맷팅 함수
function formatArrivalTime(
  barvlDt: string,
  arvlMsg2: string,
  arvlMsg3: string
) {
  if (arvlMsg2 && arvlMsg2.includes("진입")) {
    return "곧 도착 (진입중)";
  }

  if (arvlMsg3 && arvlMsg3.includes("도착")) {
    return arvlMsg3;
  }

  if (arvlMsg2) {
    return arvlMsg2;
  }

  if (barvlDt && parseInt(barvlDt) > 0) {
    const minutes = Math.ceil(parseInt(barvlDt) / 60);
    return `${minutes}분 후 도착`;
  }

  return "도착 정보 확인 중";
}

export async function POST(request: NextRequest) {
  try {
    const { line, station } = await request.json();

    // 입력 검증
    if (!line || !station) {
      return NextResponse.json(
        {
          error: "노선과 역명을 모두 입력해주세요.",
          details: "line과 station 파라미터가 필요합니다.",
        },
        { status: 400 }
      );
    }

    // API 키 확인
    const apiKey = process.env.SEOUL_SUBWAY_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error: "API 키가 설정되지 않았습니다.",
          details: "SEOUL_SUBWAY_API_KEY 환경변수를 설정해주세요.",
        },
        { status: 500 }
      );
    }

    // 서울교통공사 API 호출
    const apiUrl = `http://swopenapi.seoul.go.kr/api/subway/${apiKey}/json/realtimeStationArrival/0/10/${encodeURIComponent(
      station
    )}`;

    console.log(`API 호출: ${station}역 도착 정보 조회`);

    const response = await fetch(apiUrl);

    if (!response.ok) {
      throw new Error(`API 응답 오류: ${response.status}`);
    }

    const data = await response.json();

    // API 응답 에러 체크
    if (data.RESULT && data.RESULT.CODE !== "INFO-000") {
      return NextResponse.json(
        {
          result: [],
          message: "도착 정보 없음",
          details:
            data.RESULT.MESSAGE || "해당 역의 도착 정보를 찾을 수 없습니다.",
        },
        { status: 404 }
      );
    }

    // 데이터 존재 여부 확인
    if (!data.realtimeArrivalList || data.realtimeArrivalList.length === 0) {
      return NextResponse.json({
        result: [],
        message: "도착 정보 없음",
        details: "현재 해당 역의 도착 예정 열차가 없습니다.",
      });
    }

    // 요청된 노선 필터링 및 데이터 변환
    const filteredResults = data.realtimeArrivalList
      .filter((item: any) => {
        const itemLine = item.subwayId;
        const requestedLineNumber = line.replace(/호선$/, "");

        // 지하철 노선 ID 매핑 (서울교통공사 API 기준)
        const lineMapping: { [key: string]: string } = {
          1: "1001",
          2: "1002",
          3: "1003",
          4: "1004",
          5: "1005",
          6: "1006",
          7: "1007",
          8: "1008",
          9: "1009",
        };

        return itemLine === lineMapping[requestedLineNumber];
      })
      .map((item: any) => ({
        direction: `${item.trainLineNm} - ${item.statnNm}`,
        arrival: formatArrivalTime(item.barvlDt, item.arvlMsg2, item.arvlMsg3),
        barvlDt: item.barvlDt,
        updnLine: item.updnLine,
        trainLineNm: item.trainLineNm,
        statnNm: item.statnNm,
        recptnDt: item.recptnDt,
      }));

    // 결과 반환
    return NextResponse.json({
      result: filteredResults,
      message:
        filteredResults.length > 0
          ? "도착 정보 조회 성공"
          : "해당 노선의 도착 정보 없음",
      station: station,
      line: line,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("API 호출 실패:", error.message);

    return NextResponse.json(
      {
        error: "API 호출 실패",
        details: error.message,
        message: "서울교통공사 API 호출 중 오류가 발생했습니다.",
      },
      { status: 500 }
    );
  }
}
