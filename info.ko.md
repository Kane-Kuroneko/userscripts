<p><img src="https://raw.githubusercontent.com/Kane-Kuroneko/userscripts/f52775290cb665dc6e424960edf02252ad5bdb7f/projects/twitter-ninja/brand/falcon.png" alt="Twitter Ninja" width="36" height="36" align="middle"> <strong style="color:#35566e;">Twitter Ninja</strong> · X(Twitter) 읽기 및 미디어 도우미입니다.</p>
<p><strong style="color:#8a6742;">1.4.0 변경 사항</strong>　사이드 패널 읽기, 답글 탐색, 미디어 도구와 계정 작업을 함께 제공합니다. 자동 차단은 선택 기능이며 기본값은 꺼짐입니다.</p>
<p><strong style="color:#8a6742;">상호작용</strong>　게시, 답글, 마음에 들어요, 재게시, 팔로우, 차단 작업은 X 페이지의 동작을 사용합니다. 자동 차단을 켜면 불러온 계정에 선택한 규칙을 적용합니다. X의 동작 변경이나 계정 제한이 발생할 수 있습니다.</p>
<h3><strong style="color:#35566e;">기능</strong></h3>
<p><strong style="color:#35566e;">📖 사이드 패널 읽기</strong>　타임라인을 떠나지 않고 사이드 패널에서 게시물, 인용 게시물, X가 불러온 답글을 읽을 수 있습니다. 답글을 더 불러오려면 X에서 대화를 연 뒤 패널로 돌아오세요. 답글을 오가도 상위 맥락을 유지합니다.</p>
<p><strong style="color:#35566e;">↗️ 게시물 및 계정 작업</strong>　패널에서 마음에 들어요, 북마크, 재게시, 답글, 인용을 사용할 수 있습니다. 작성자 정보와 타임라인에는 팔로우 및 차단 작업이 표시됩니다. 답글과 인용은 X 작성기를 열어 내용을 확인한 뒤 보낼 수 있습니다. 빠른 차단은 선택한 계정에 적용됩니다.</p>
<p><strong style="color:#456658;">🖼️ 미디어 갤러리 및 저장</strong>　불러온 사진과 재생 가능한 MP4를 갤러리에서 열 수 있습니다. 게시물 미디어를 둘러보고 몰입 보기와 재생 제어를 사용하며 이미지를 복사하거나 로컬에서 읽을 수 있는 파일로 내보낼 수 있습니다. 이 기기에 이미 불러와 읽을 수 있는 미디어만 사용할 수 있습니다. 이미지는 페이지 해상도로 PNG 내보내기 됩니다. 브라우저 제한에 따라 읽을 수 있는 로컬 캐시 파일이 필요할 수 있습니다. 스트림과 불완전한 동영상 미리보기는 저장할 수 없습니다.</p>
<p><strong style="color:#35566e;">👤 작성자 정보</strong>　X가 불러온 소개, 팔로우 관계 및 인증 정보를 표시합니다. 호버 카드에는 사용 가능한 프로필 정보와 함께 팔로우하는 계정이 표시될 수 있습니다. 없는 정보는 비워 둡니다.</p>
<p><strong style="color:#35566e;">◌ 숨겨진 콘텐츠 및 답글</strong>　X가 숨긴 콘텐츠를 표시하고 “더 찾아보기” 영역을 접을 수 있습니다. X 검색 설정에서 “차단 및 뮤트 계정 제외”를 끄면 해당 계정의 답글을 표시할 수 있습니다. X가 제공하는 답글만 표시합니다.</p>
<p><strong style="color:#8a6742;">⚙️ 선택형 자동 차단 및 AI 평가</strong>　자동 차단 및 AI 평가는 기본적으로 꺼져 있습니다. 켜면 나를 차단한 계정을 차단할 수 있습니다. AI 평가는 127.0.0.1에서 실행되는 로컬 모델 서비스를 사용하며 프로필 소개와 불러온 최근 게시물 최대 20개를 해당 서비스로 보냅니다. 자동 평가를 켜기 전에 로컬 모델 서비스와 개인정보 처리 방침을 확인하세요. 계정 확인 사이에는 설정된 대기 시간을 둡니다.</p>
<h3><strong style="color:#456658;">설치 및 설정</strong></h3>
<p>선언된 GM API를 지원하는 Tampermonkey, Violentmonkey, ScriptCat 등의 유저스크립트 관리자로 설치하세요. 게시물을 클릭하면 읽기 패널이 열리고, 떠 있는 매 아이콘을 클릭하면 설정이 열립니다.</p>
<p>인터페이스 언어와 패널 위치를 선택하고 기능별 사용 여부, 계정 확인 간격, 다운로드 기록 조회 및 삭제를 설정할 수 있습니다. 설정과 다운로드 기록은 스크립트 관리자에 저장됩니다.</p>
<h3><strong style="color:#456658;">개인정보 및 데이터</strong></h3>
<p>X 페이지에 표시된 게시물과 프로필 정보를 읽습니다. 미디어 작업에는 이미 불러와 로컬에서 읽을 수 있는 파일을 사용합니다. 이미지는 페이지 해상도로 PNG 내보내기할 수 있습니다. 자동 AI 평가는 프로필 소개와 불러온 최근 게시물 최대 20개를 127.0.0.1의 로컬 모델 서비스로 보냅니다. 스크립트 관리자 설정과 다운로드 기록은 보내지 않습니다.</p>
<h3><strong style="color:#8a6742;">계정 안전</strong></h3>
<p>계정 작업으로 제한이나 정지가 발생할 수 있습니다. X의 정책과 집행 방식은 바뀔 수 있으며 계정이 제한되지 않는다고 보장하는 스크립트는 없습니다.</p>
<p><strong style="color:#8a6742;">이 스크립트를 사용하면 계정 제한 및 정지를 포함한 관련 위험을 이해하고 자발적으로 수용하는 것으로 간주합니다.</strong></p>
<h3><strong style="color:#35566e;">공개 베타 및 피드백</strong></h3>
<p>스크립트는 공개 베타입니다. 버그가 있거나 X 변경 사항에 대응하는 데 시간이 걸릴 수 있습니다.</p>
<p>기능이 작동하지 않으면 평가하기 전에 <a href="https://greasyfork.org/ko/scripts/611400-twitter-ninja/feedback"><strong style="color:#426d8a;">피드백 게시판</strong></a>에 신고하고 확인할 시간을 주세요. 후속 조치 후 대부분의 문제를 영업일 기준 3일 이내 해결하는 것을 목표로 합니다.</p>
<p>브라우저 및 버전, 스크립트 버전, 재현 단계, 민감 정보를 가린 스크린샷을 포함하세요. 로그인 정보, 비공개 메시지 또는 계정 토큰은 보내지 마세요.</p>
<h3><strong style="color:#35566e;">이전 화면(1.0.x)</strong></h3>
<p>아래 이미지는 이전 화면입니다. 일부 기능은 이후 변경되었습니다.</p>
<p><a href="https://raw.githubusercontent.com/Kane-Kuroneko/userscripts/dc20ecc4b86e71beb5522f1e6e14bf4ba542ee06/projects/twitter-ninja/release/showcase/en/01-drawer.jpg"><img src="https://raw.githubusercontent.com/Kane-Kuroneko/userscripts/dc20ecc4b86e71beb5522f1e6e14bf4ba542ee06/projects/twitter-ninja/release/showcase/en/preview-01-drawer.jpg" alt="사이드 패널과 답글" width="520"></a> <a href="https://raw.githubusercontent.com/Kane-Kuroneko/userscripts/dc20ecc4b86e71beb5522f1e6e14bf4ba542ee06/projects/twitter-ninja/release/showcase/en/02-gallery.jpg"><img src="https://raw.githubusercontent.com/Kane-Kuroneko/userscripts/dc20ecc4b86e71beb5522f1e6e14bf4ba542ee06/projects/twitter-ninja/release/showcase/en/preview-02-gallery.jpg" alt="미디어 갤러리" width="520"></a></p>
<p><a href="https://raw.githubusercontent.com/Kane-Kuroneko/userscripts/dc20ecc4b86e71beb5522f1e6e14bf4ba542ee06/projects/twitter-ninja/release/showcase/en/03-profile-actions.jpg"><img src="https://raw.githubusercontent.com/Kane-Kuroneko/userscripts/dc20ecc4b86e71beb5522f1e6e14bf4ba542ee06/projects/twitter-ninja/release/showcase/en/preview-03-profile-actions.jpg" alt="작성자 정보" width="520"></a> <a href="https://raw.githubusercontent.com/Kane-Kuroneko/userscripts/dc20ecc4b86e71beb5522f1e6e14bf4ba542ee06/projects/twitter-ninja/release/showcase/en/04-settings.jpg"><img src="https://raw.githubusercontent.com/Kane-Kuroneko/userscripts/dc20ecc4b86e71beb5522f1e6e14bf4ba542ee06/projects/twitter-ninja/release/showcase/en/preview-04-settings.jpg" alt="설정" width="520"></a></p>