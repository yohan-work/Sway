// DOM 요소들
const lineSelect = document.getElementById('line-select');
const stationInput = document.getElementById('station-input');
const searchBtn = document.getElementById('search-btn');
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('error-message');
const errorText = document.getElementById('error-text');
const resultsContainer = document.getElementById('results-container');
const resultsTitle = document.getElementById('results-title');
const arrivalList = document.getElementById('arrival-list');
const lastUpdatedTime = document.getElementById('last-updated-time');
const autoRefreshToggle = document.getElementById('auto-refresh-toggle');
const stationSuggestions = document.getElementById('station-suggestions');

// 전역 변수
let autoRefreshInterval = null;
let currentSearchData = null;

// 서울 지하철 주요 역명 데이터
const stationNames = [
    '강남', '강변', '건대입구', '고속터미널', '교대', '구로', '금정', '노원',
    '동대문', '동작', '뚝섬', '명동', '방배', '사당', '서울역', '성수',
    '신도림', '신림', '신촌', '압구정', '역삼', '영등포구청', '용산', '을지로입구',
    '이태원', '잠실', '종로3가', '중구청', '충무로', '홍대입구', '회현',
    '가산디지털단지', '개봉', '구일', '구파발', '까치산', '녹번', '대림', '도봉산',
    '불광', '수서', '수유', '신사', '안국', '연신내', '오목교', '왕십리',
    '응암', '종각', '충정로', '합정', '혜화', '화곡', '4·19민주묘지',
    '가락시장', '강동', '길동', '굽은다리', '남성', '둔촌동', '마천', '명일',
    '몽촌토성', '방이', '삼성', '석촌', '송파', '신천', '암사', '올림픽공원',
    '천호', '풍납토성', '거여', '개롱', '경찰병원', '고덕', '굽은다리',
    '남위례', '마천', '모란', '복정', '산성', '수진', '신흥', '오금',
    '위례', '장지', '창곡천', '천마산', '하남검단산', '하남시청', '하남풍산'
];

// 이벤트 리스너 등록
document.addEventListener('DOMContentLoaded', function() {
    searchBtn.addEventListener('click', handleSearch);
    stationInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });
    
    // 역명 자동완성
    stationInput.addEventListener('input', handleStationInput);
    stationInput.addEventListener('blur', function() {
        setTimeout(() => {
            stationSuggestions.style.display = 'none';
        }, 200);
    });
    
    // 자동 새로고침 토글
    autoRefreshToggle.addEventListener('change', handleAutoRefreshToggle);
});

// 역명 입력 처리
function handleStationInput(e) {
    const value = e.target.value.trim();
    
    if (value.length < 1) {
        stationSuggestions.style.display = 'none';
        return;
    }
    
    const filteredStations = stationNames.filter(station => 
        station.includes(value) || station.toLowerCase().includes(value.toLowerCase())
    );
    
    if (filteredStations.length > 0) {
        showStationSuggestions(filteredStations);
    } else {
        stationSuggestions.style.display = 'none';
    }
}

// 역명 자동완성 표시
function showStationSuggestions(stations) {
    stationSuggestions.innerHTML = '';
    
    stations.slice(0, 5).forEach(station => {
        const item = document.createElement('div');
        item.className = 'suggestion-item';
        item.textContent = station;
        item.addEventListener('click', function() {
            stationInput.value = station;
            stationSuggestions.style.display = 'none';
        });
        stationSuggestions.appendChild(item);
    });
    
    stationSuggestions.style.display = 'block';
}

// 검색 처리
async function handleSearch() {
    const line = lineSelect.value;
    const station = stationInput.value.trim();
    
    if (!line || !station) {
        showError('노선과 역명을 모두 입력해주세요.');
        return;
    }
    
    // 역명에서 '역' 제거 (API 호출 시)
    const stationName = station.replace(/역$/, '');
    
    currentSearchData = { line, station: stationName };
    await searchSubwayArrival(line, stationName);
}

// 지하철 도착 정보 검색
async function searchSubwayArrival(line, station) {
    showLoading();
    
    try {
        const response = await fetch('/api/subway-arrival', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ line, station })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.details || data.error || '알 수 없는 오류가 발생했습니다.');
        }
        
        showResults(data);
        
    } catch (error) {
        console.error('검색 오류:', error);
        showError(error.message || '네트워크 오류가 발생했습니다.');
    }
}

// 로딩 표시
function showLoading() {
    hideAll();
    loading.classList.remove('hidden');
}

// 에러 표시
function showError(message) {
    hideAll();
    errorText.textContent = message;
    errorMessage.classList.remove('hidden');
}

// 결과 표시
function showResults(data) {
    hideAll();
    
    resultsTitle.textContent = `${data.station}역 ${data.line} 도착 정보`;
    lastUpdatedTime.textContent = new Date().toLocaleString('ko-KR');
    
    if (data.result && data.result.length > 0) {
        displayArrivalList(data.result);
    } else {
        arrivalList.innerHTML = `
            <div class="arrival-item">
                <div class="arrival-info">
                    <div class="direction">현재 운행 중인 열차가 없습니다</div>
                    <div class="arrival-time">정보 없음</div>
                </div>
            </div>
        `;
    }
    
    resultsContainer.classList.remove('hidden');
}

// 도착 정보 리스트 표시
function displayArrivalList(arrivals) {
    arrivalList.innerHTML = '';
    
    arrivals.forEach((arrival, index) => {
        const item = document.createElement('div');
        item.className = 'arrival-item';
        item.style.animationDelay = `${index * 0.1}s`;
        
        const isSoon = arrival.arrival.includes('진입') || arrival.arrival.includes('곧');
        const timeClass = isSoon ? 'arrival-time soon' : 'arrival-time';
        
        item.innerHTML = `
            <div class="arrival-info">
                <div class="direction">
                    <i class="fas fa-arrow-right"></i>
                    ${arrival.direction}
                </div>
                <div class="${timeClass}">
                    ${arrival.arrival}
                </div>
            </div>
        `;
        
        arrivalList.appendChild(item);
    });
}

// 모든 결과 숨기기
function hideAll() {
    loading.classList.add('hidden');
    errorMessage.classList.add('hidden');
    resultsContainer.classList.add('hidden');
}

// 자동 새로고침 토글 처리
function handleAutoRefreshToggle(e) {
    if (e.target.checked) {
        startAutoRefresh();
    } else {
        stopAutoRefresh();
    }
}

// 자동 새로고침 시작
function startAutoRefresh() {
    if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
    }
    
    autoRefreshInterval = setInterval(() => {
        if (currentSearchData) {
            searchSubwayArrival(currentSearchData.line, currentSearchData.station);
        }
    }, 30000); // 30초마다 새로고침
}

// 자동 새로고침 중지
function stopAutoRefresh() {
    if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
        autoRefreshInterval = null;
    }
}

// 페이지 언로드 시 자동 새로고침 정리
window.addEventListener('beforeunload', function() {
    stopAutoRefresh();
});

// 키보드 네비게이션 (접근성 향상)
document.addEventListener('keydown', function(e) {
    // Ctrl + Enter로 검색
    if (e.ctrlKey && e.key === 'Enter') {
        handleSearch();
    }
    
    // ESC로 자동완성 닫기
    if (e.key === 'Escape') {
        stationSuggestions.style.display = 'none';
    }
});

// 서비스 워커 등록 (PWA 지원)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js')
            .then(function(registration) {
                console.log('ServiceWorker registration successful');
            })
            .catch(function(err) {
                console.log('ServiceWorker registration failed');
            });
    });
}
