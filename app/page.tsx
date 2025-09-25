"use client";

import { useState, useEffect } from "react";

interface ArrivalInfo {
  direction: string;
  arrival: string;
  barvlDt: string;
  updnLine: string;
  trainLineNm: string;
  statnNm: string;
  recptnDt: string;
}

interface ApiResponse {
  result: ArrivalInfo[];
  message: string;
  station: string;
  line: string;
  timestamp: string;
}

export default function Home() {
  const [selectedLine, setSelectedLine] = useState<string>("");
  const [stationName, setStationName] = useState<string>("");
  const [arrivalData, setArrivalData] = useState<ArrivalInfo[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [lastUpdated, setLastUpdated] = useState<string>("");
  const [autoRefresh, setAutoRefresh] = useState<boolean>(false);

  const lines = [
    { value: "1호선", label: "1호선" },
    { value: "2호선", label: "2호선" },
    { value: "3호선", label: "3호선" },
    { value: "4호선", label: "4호선" },
    { value: "5호선", label: "5호선" },
    { value: "6호선", label: "6호선" },
    { value: "7호선", label: "7호선" },
    { value: "8호선", label: "8호선" },
    { value: "9호선", label: "9호선" },
  ];

  const searchSubwayArrival = async () => {
    if (!selectedLine || !stationName.trim()) {
      setError("노선과 역명을 모두 입력해주세요.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/subway-arrival", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          line: selectedLine,
          station: stationName.replace(/역$/, ""), // 역 제거
        }),
      });

      const data: ApiResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "알 수 없는 오류가 발생했습니다.");
      }

      setArrivalData(data.result);
      setLastUpdated(new Date().toLocaleString("ko-KR"));
    } catch (err: any) {
      setError(err.message || "네트워크 오류가 발생했습니다.");
      setArrivalData([]);
    } finally {
      setLoading(false);
    }
  };

  // 자동 새로고침
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (autoRefresh && selectedLine && stationName.trim()) {
      interval = setInterval(() => {
        searchSubwayArrival();
      }, 30000); // 30초마다
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh, selectedLine, stationName]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      searchSubwayArrival();
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#000", color: "#fff" }}>
      {/* Header */}
      <header
        style={{
          borderBottom: "1px solid #333",
          padding: "2rem 0",
          textAlign: "center",
        }}
      >
        <div className="container">
          <h1
            style={{
              fontSize: "2.5rem",
              fontWeight: "300",
              marginBottom: "1rem",
            }}
          >
            Seoul Subway Real-Time Arrival Information
          </h1>
          <p style={{ fontSize: "1.2rem", color: "#999" }}>
            Check the arrival time of the subway in real time
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="container" style={{ padding: "3rem 1rem" }}>
        {/* Search Section */}
        <div className="card">
          <div style={{ marginBottom: "2rem" }}>
            <div className="grid grid-2" style={{ marginBottom: "1.5rem" }}>
              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "0.5rem",
                    fontWeight: "500",
                  }}
                >
                  Line Selection
                </label>
                <select
                  className="select"
                  value={selectedLine}
                  onChange={(e) => setSelectedLine(e.target.value)}
                >
                  <option value="">노선을 선택하세요</option>
                  {lines.map((line) => (
                    <option key={line.value} value={line.value}>
                      {line.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "0.5rem",
                    fontWeight: "500",
                  }}
                >
                  Station Name
                </label>
                <input
                  className="input"
                  type="text"
                  placeholder="예: 강남역, 홍대입구, 서울역"
                  value={stationName}
                  onChange={(e) => setStationName(e.target.value)}
                  onKeyPress={handleKeyPress}
                />
              </div>
            </div>

            <button
              className="button"
              onClick={searchSubwayArrival}
              disabled={loading}
              style={{ width: "100%" }}
            >
              {loading ? "🔄 Checking..." : "Check Arrival Information"}
            </button>
          </div>
        </div>

        {/* Results Section */}
        {(arrivalData.length > 0 || error || loading) && (
          <div className="card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "1rem",
                flexWrap: "wrap",
                gap: "1rem",
              }}
            >
              <h2 style={{ fontSize: "1.5rem", fontWeight: "400" }}>
                {selectedLine &&
                  stationName &&
                  `${stationName} ${selectedLine} 도착 정보`}
              </h2>
              <div
                style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
              >
                <label style={{ fontSize: "0.9rem", color: "#666" }}>
                  <input
                    type="checkbox"
                    checked={autoRefresh}
                    onChange={(e) => setAutoRefresh(e.target.checked)}
                    style={{ marginRight: "0.5rem" }}
                  />
                  자동 새로고침 (30초)
                </label>
              </div>
            </div>

            {lastUpdated && (
              <p
                style={{
                  fontSize: "0.9rem",
                  color: "#666",
                  textAlign: "right",
                  marginBottom: "1.5rem",
                }}
              >
                마지막 업데이트: {lastUpdated}
              </p>
            )}

            {loading && (
              <div style={{ textAlign: "center", padding: "3rem" }}>
                <p>도착 정보를 조회하는 중...</p>
              </div>
            )}

            {error && (
              <div
                style={{
                  background: "#f5f5f5",
                  border: "1px solid #e5e5e5",
                  borderRadius: "8px",
                  padding: "1.5rem",
                  textAlign: "center",
                }}
              >
                <p style={{ fontWeight: "500" }}>{error}</p>
              </div>
            )}

            {arrivalData.length > 0 && (
              <div style={{ display: "grid", gap: "1rem" }}>
                {arrivalData.map((item, index) => (
                  <div
                    key={index}
                    style={{
                      background: "#fff",
                      border: "1px solid #e5e5e5",
                      borderRadius: "8px",
                      padding: "1.5rem",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "1rem",
                    }}
                  >
                    <div style={{ fontSize: "1.1rem", fontWeight: "500" }}>
                      {item.direction}
                    </div>
                    <div
                      style={{
                        padding: "0.5rem 1rem",
                        borderRadius: "6px",
                        fontSize: "1rem",
                        fontWeight: "500",
                        background:
                          item.arrival.includes("진입") ||
                          item.arrival.includes("곧")
                            ? "#e5e5e5"
                            : "#f5f5f5",
                        color: "#000",
                      }}
                    >
                      {item.arrival}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loading &&
              !error &&
              arrivalData.length === 0 &&
              selectedLine &&
              stationName && (
                <div style={{ textAlign: "center", padding: "2rem" }}>
                  <p style={{ color: "#666" }}>
                    현재 운행 중인 열차가 없습니다
                  </p>
                </div>
              )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer
        style={{
          background: "#000",
          borderTop: "1px solid #333",
          padding: "1.5rem 0",
          textAlign: "center",
          marginTop: "auto",
        }}
      >
        <div className="container">
          <p style={{ color: "#999" }}>
            © 2024 서울 지하철 실시간 정보 서비스 | 데이터 제공: 서울교통공사
          </p>
        </div>
      </footer>
    </div>
  );
}
