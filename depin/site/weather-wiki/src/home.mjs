// 첫 화면과 기록 쪽의 목록. v 의 숫자는 그 문서의 key 와 같아야 하고 다르면 빌드가 멈춘다(alt:1 은 눈으로 확인한 예외)
export const WORLD=[
 {slug:'death-valley-1913',i:'hot',what:'가장 높은 기온',v:'56.7℃',where:'미국 데스밸리, 1913년 7월 10일',note:'기록을 의심하는 연구가 있습니다'},
 {slug:'vostok-1983',i:'cold',what:'가장 낮은 기온',v:'−89.2℃',where:'남극 보스토크 기지, 1983년 7월 21일',note:'땅 위에서 잰 값입니다'},
 {slug:'mawsynram',i:'rain',alt:1,what:'한 해 비가 가장 많은 곳',v:'약 11,870mm',where:'인도 마우신람, 연평균',note:'바로 옆 체라푼지와 다툽니다'},
 {slug:'megaflash',i:'bolt',what:'가장 긴 번개',v:'829km',where:'미국 대평원, 2017년 10월 22일',note:''},
 {slug:'typhoon-tip-1979',i:'gauge',what:'가장 낮은 바다 위 기압',v:'870hPa',where:'태풍 팁, 1979년 10월 12일',note:''},
 {slug:'tri-state-tornado-1925',i:'twist',alt:1,what:'가장 멀리 간 토네이도',v:'약 352km',where:'미국 세 개 주, 1925년 3월 18일',note:''}];
export const KOREA=[
 {slug:'yangsan-hottest-day',i:'hot',what:'가장 높은 기온',v:'42.5℃',where:'양산, 2026년 8월 2일',note:'그 전해까지는 홍천 41.0℃(2018년)'},
 {slug:'yangpyeong-coldest-day',i:'cold',what:'가장 낮은 기온',v:'−32.6℃',where:'양평, 1981년 1월 5일',note:''},
 {slug:'rusa-gangneung-870mm',i:'rain',what:'하루에 가장 많은 비',v:'870.5mm',where:'강릉, 2002년 8월 31일',note:'태풍 루사'},
 {slug:'hourly-rain-record',i:'rain',what:'한 시간에 가장 많은 비',v:'152.2mm',where:'군산, 2025년 9월 7일',note:'오래 1위로 통한 값은 순천 145mm(1998년)'}];
// 「처음 오셨다면 이 이야기부터」
export const STARTERS=['fish-rain','parasite-rain','great-smog-1952','bermuda-triangle','first-snow','year-without-summer','cheugugi','aurora','butterfly-effect'];
// 「오늘」 칸에 같은 이야기가 나온 날, 겹친 카드 자리에 대신 들어간다
export const SPARE='sailing-stones';
// 찾기 상자 아래 바로가기
export const TRY=[['fish-rain','물고기 비'],['parasite-rain','기생충의 폭우'],['aurora','오로라'],['krakatoa-1883','크라카타우']];
