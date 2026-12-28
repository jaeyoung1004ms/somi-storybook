// 색칠 도안 종류 [이름, 단추 글자, 도안들]. 한 도안이 여러 곳에 들어가도 됨. 새 도안을 넣으면 여기에도 적을 것(python3 tools/paint_pages.py kinds 로 빠진 것 확인)
const KINDS=[
['somi','소미','kidslunch mochi kaminari sensoji asakusa skytree tokyo name idol icecart santa bike hanbok winter birthday night spring summer autumn somi'],
['pet','동물 친구','bearbakery bearpicnic bearcake bearice bearpajama bearteacup cats dogs zoo farm horse2 owl peacock circus aquarium hotspring fish bunny music vet rain bee teddy rainbow school bath bakery kitchen cafe party songpyeon library igloo swing dinosaur submarine stars'],
['magic','공주와 마법','unicorn cinderella princess mermaid fairy ballet dress dragon wizard mushroom'],
['food','맛있는 것','kidslunch crepe mochi asakusa bearbakery bearpicnic bearcake bearice cupcake sweets donut icecream icecart bakery cafe kitchen market picnic songpyeon party birthday'],
['trip','여행과 모험','kidslunch crepe mochi kaminari sensoji asakusa skytree bearteacup train tokyo submarine balloonride space camp stars dinosaur treehouse aquarium bike playground horse robot beach'],
['season','계절과 명절','picnic spring summer beach fireworks rain autumn songpyeon hanok hanbok winter skating igloo hotspring santa xmas snowman'],
['flower','꽃과 무늬','mandala snowman butterfly garden swing peacock bee rainbow name mushroom fairy'],
['place','집과 가게','crepe kaminari sensoji asakusa house library treehouse princess dress icecream market bakery cafe kitchen school bath teddy robot hanok']
].map(([k,n,l])=>[k,n,l.split(' ')]);
