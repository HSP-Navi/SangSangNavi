import { AppCore } from './app/AppCore';
import { installBack } from './components/Back';
import { installMap } from './features/map/MapHome';
import { installMobile } from './features/mobile/Mobile';
import { installSmooth } from './lib/smooth';
// 서버와 잇는 네 가지. NAVI에 저장, 시간표, 대화, AI를 붙인다
import './server/save';
import './server/time';
import './server/talk';
import './server/ai';

// 지도, 돌아가기, 움직임, 휴대폰 동작을 AppCore에 더한다. 뒤의 것이 앞의 것을 감싸므로 순서를 바꾸지 않는다
installMap(AppCore);
installBack(AppCore);
installSmooth(AppCore);
installMobile(AppCore);
