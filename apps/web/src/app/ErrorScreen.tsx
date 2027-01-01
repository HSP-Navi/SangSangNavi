/** 화면을 그리다 오류가 났을 때. 기록은 브라우저에 남아 있으니 다시 열면 된다 */
export function ErrorScreen() {
  return (
    <main className="ss tw:flex tw:min-h-dvh tw:flex-col tw:items-center tw:justify-center tw:gap-4 tw:bg-bg tw:p-6 tw:text-center tw:font-sans tw:text-ink">
      <img src="img/boogi-front.png" alt="" width={73} height={120} />
      <h1 className="tw:m-0 tw:text-2xl tw:font-extrabold">화면을 열지 못했어요</h1>
      <p className="tw:m-0 tw:text-sub">적어 둔 계획과 기록은 이 브라우저에 그대로 있어요</p>
      <button
        className="tw:min-h-11 tw:cursor-pointer tw:rounded-xl tw:border-0 tw:bg-route tw:px-5 tw:font-sans tw:text-base tw:font-bold tw:text-bg"
        onClick={() => {
          location.hash = '/map';
          location.reload();
        }}
      >
        홈으로 다시 열기
      </button>
    </main>
  );
}
