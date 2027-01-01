// 화면에서 쓰는 브라우저 밖의 것들
declare module '*.woff2';

interface Window {
  /** 화면 점검용 */
  __app9?: any;
  /** public/vendor에서 불러온다 */
  Tesseract?: any;
  claude?: { use(name: string): Promise<any> };
}

interface Navigator {
  standalone?: boolean;
}
