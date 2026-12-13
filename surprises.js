export const SURPRISES = [
  { name: '雪人招手', wish: '愿你回家的路上，总有人笑着向你招手。' },
  { name: '星星烟花', wish: '愿你悄悄许下的愿望，明年开出一朵花。' },
  { name: '圣诞礼盒', wish: '愿你拆开这个冬天，遇见意想不到的欢喜。' },
  { name: '驯鹿夜航', wish: '愿远方的牵挂，今晚都能准时送达。' },
  { name: '暖冬可可', wish: '愿你有空坐下来，慢慢喝一杯热可可。' },
  { name: '铃儿叮当', wish: '愿下一次铃声响起，传来你等了很久的好消息。' },
  { name: '雪夜小屋', wish: '愿夜再深，也有一盏灯为你亮着。' },
  { name: '极光之森', wish: '愿你在新的一年，亲眼看见向往已久的风景。' },
  { name: '姜饼圆舞', wish: '愿你听见喜欢的歌，就开心得跟着轻轻晃。' },
  { name: '圣诞列车', wish: '愿你的下一站，正好有人来接。' },
  { name: '水晶雪球', wish: '愿你珍藏的小小欢喜，想起来时依然闪闪发亮。' },
  { name: '冬日邮局', wish: '愿你惦记的人，此刻也正好想起你。' },
]

// Draw in a shared 260 × 140 viewBox. Each instance gets its own paint IDs.
let serial = 0
const repeat = (n, fn) => Array.from({length:n}, (_, i) => fn(i)).join('')
const star = (x,y,s=1,color='#ffda88') => `
  <path transform="translate(${x} ${y}) scale(${s})" fill="${color}"
    d="M0-10 3-3.5 10-3 5 2 6 9 0 5.5-6 9-5 2-10-3-3-3.5Z"/>`
const tree = (x,y,s=1) => `
  <g transform="translate(${x} ${y}) scale(${s})">
    <path stroke="#c68850" stroke-width="5" d="M0 0v-14"/>
    <path fill="#11635a" d="M0-59-12-35h5l-10 14h6L-22-7Q0 0 22-7L11-21h6L7-35h5Z"/>
    <path fill="#72b99e" d="M0-59-12-35l10-5-15 19 14-5-19 19 20-7Z"/>
    <path fill="#f2faf1" d="M0-59-10-39l7-4 6 3 7 1ZM-9-32l-8 11 13-6 10 2 11 4-8-11 1 4-12-4-9 4Z"/>
  </g>`
const hill = `<path fill="#639f99" d="M11 124Q64 97 128 111T247 115Q155 149 11 124Z"/>
  <path fill="#d5e8dd" d="M8 117Q51 100 125 113T252 111Q184 155 8 117Z"/>
  <path fill="#fff9e9" d="M9 117Q50 100 125 113T252 111Q189 134 118 119T9 117Z"/>`
const forest = tree(53,114,.72)+tree(76,116,.44)+tree(191,118,.56)+tree(212,115,.89)
const moon = `<circle cx="186" cy="40" r="27" fill="url(#gold)"/>
  <circle cx="186" cy="40" r="33" fill="none" stroke="#ffeaaa" opacity=".16"/>`
const smile = (x,y,c='#142b32') => `
  <g transform="translate(${x} ${y})" fill="${c}">
    <circle cx="-9" cy="0" r="2.2"/><circle cx="9" cy="0" r="2.2"/>
    <path d="M-5 7Q0 12 5 7" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/>
    <path stroke="#ff9275" stroke-width="4" stroke-linecap="round" d="M-15 5h3M12 5h3"/>
  </g>`
const heart = `<path fill="url(#red)" d="M0 13C-30-5-9-21 0-10 9-21 30-5 0 13Z"/>`
const smoke = (x,y) => repeat(3,i=>`<circle cx="${x}" cy="${y}" r="4" fill="#fff5dd"
  class="gct-puff" style="animation-delay:${-.7*i}s"/>`)
const burst = (x,y,color,delay,scale) => `
  <g transform="translate(${x} ${y}) scale(${scale})" style="--gct-delay:${delay}s">
    <g class="gct-burst">
      ${repeat(12,i=>`<g transform="rotate(${30*i})" fill="${color}">
        <path d="M0-16V-31" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>
        <circle cy="-37" r="1.8"/>${i%2?'':star(0,-45,.45,color)}
      </g>`)}
    </g>
    <g class="gct-spark">${star(0,0,1.4,color)}</g>
  </g>`
const bell = (x,angle) => `
  <g transform="translate(${x} 50) rotate(${angle})">
    <circle r="7" fill="none" stroke="#ffd778" stroke-width="4"/>
    <circle cy="49" r="9" fill="#b3652e"/>
    <path fill="url(#gold)" d="M-30 48C-14 33-28 3 0 3S14 33 30 48Z"/>
    <path stroke="#fff8c8" stroke-width="4" fill="none" d="M-13 25Q-12 14-5 12"/>
    <path stroke="#ac5c26" stroke-width="2" d="M-22 37H22"/>
    <rect x="-33" y="44" width="66" height="8" rx="4" fill="url(#gold)"/>
  </g>`
const carriage = x=>`
  <g transform="translate(${x} 79)">
    <rect width="52" height="28" rx="3" fill="#147466"/>
    <rect x="-3" y="-5" width="58" height="7" rx="3" fill="#fff2d7"/>
    ${repeat(3,i=>`<rect x="${5+15*i}" y="6" width="11" height="13" rx="2" fill="url(#gold)"/>`)}
  </g>`

// The same artwork is shown at a smaller size above each wish.
const scenes = [
  ['和雪人打招呼','pop', `
    ${hill+forest}
    <path d="M115 92 88 80 82 72M88 80 78 80" fill="none" stroke="#b78057" stroke-width="4" stroke-linecap="round"/>
    <g class="gct-wave">
      <path d="M149 94 174 66" stroke="#bb8154" stroke-width="5"/>
      <path fill="url(#red)" d="M168 77C159 71 157 57 167 62 170 46 190 56 182 68L175 77Z"/>
      <path stroke="#fff4cf" stroke-width="6" d="M164 70 177 78"/>
    </g>
    <ellipse cx="130" cy="99" rx="31" ry="26" fill="url(#ice)"/>
    <circle cx="130" cy="96" r="3" fill="#25414a"/><circle cx="130" cy="109" r="3" fill="#25414a"/>
    <path fill="#a32d30" d="M138 81q8 22 17 24l9-9-14-19Z"/>
    <path fill="url(#red)" d="M108 70q22 12 44 0l3 12q-24 10-50 0Z"/>
    <circle cx="130" cy="55" r="24" fill="url(#ice)"/>
    ${smile(130,55)}
    <path fill="#f29032" d="M129 55 141 59 128 60Z"/>
    <g transform="rotate(-9 130 42)">
      <path fill="url(#red)" d="M107 40Q118 3 152 23L161 37 145 30 154 45Z"/>
      <rect x="102" y="36" width="56" height="11" rx="6" fill="#fff6de"/>
      <circle cx="161" cy="36" r="7" fill="#fff6de"/>
    </g>`],
  ['再放一次烟花','sparkle', `
    ${hill+forest}
    ${burst(63,64,'#ff9986',.32,.76)+burst(192,65,'#96eed6',.62,.8)+burst(128,53,'#ffdc89',0,1.04)}`],
  ['再拆一次礼物','carol', `
    <ellipse cx="130" cy="123" rx="65" ry="7" fill="#0c171a" opacity=".55"/>
    <rect x="91" y="72" width="78" height="51" rx="5" fill="url(#red)"/>
    <path fill="url(#gold)" d="M123 72h14v51h-14z"/>${star(106,96,.57)+star(154,107,.42)}
    <g class="gct-lid">
      <path d="M130 68C74 53 119 27 130 68 142 27 186 53 130 68Z" fill="none" stroke="#ffcf73" stroke-width="7"/>
      <rect x="86" y="61" width="88" height="16" rx="3" fill="url(#red)"/>
      <rect x="122" y="61" width="16" height="16" fill="url(#gold)"/>
    </g>
    <g class="gct-greeting">
      <text x="130" y="29" fill="#ffe6a8" font-family="Georgia,serif" font-size="24" font-style="italic" text-anchor="middle">Merry Christmas</text>
      ${star(62,54,.8)+star(139,50,.75)+star(118,61,.45)+star(82,106,.4)}
    </g>`],
  ['再飞一趟','bell', `
    ${moon+hill+forest}
    <g class="gct-flight">
      <g transform="rotate(-9 126 62)">
        <path d="M104 77Q119 88 153 61" stroke="#f3cf84" stroke-width="2" fill="none"/>
        <path d="M58 89h46q15 0 15-11M70 79v10m27-10v10" stroke="#f3cf84" stroke-width="3" fill="none"/>
        <rect x="66" y="53" width="26" height="24" rx="2" fill="#edbc62"/><path stroke="#de4844" stroke-width="5" d="M79 53v23M66 63h26"/>
        <path fill="url(#red)" d="M53 59q23 17 47 8l8-8q10 21-12 24H71Z"/>
        ${star(82,74,.6)}
        <path d="M148 61l-14 13-8-2m34-12 16 10 6-2m-32-11-17-5m37-12-5-20m3 12-10-6m15 11 5-14"
          stroke="#bc7943" stroke-width="4" stroke-linecap="round" fill="none"/>
        <ellipse cx="155" cy="56" rx="20" ry="11" fill="#cb874b"/>
        <path fill="#cb874b" d="M157 52 166 36Q174 28 182 39L191 43Q191 53 173 50L169 60Z"/>
        <circle cx="176" cy="41" r="2" fill="#352021"/><circle cx="191" cy="44" r="4" fill="#ff5142"/>
        <path d="M160 45l13 7" stroke="#ed4540" stroke-width="5"/>
      </g>
    </g>`],
  ['吹一吹热可可','pop', `
    <ellipse cx="130" cy="119" rx="66" ry="10" fill="url(#ice)"/>
    <path d="M161 65C216 39 204 111 161 103" stroke="#d84739" stroke-width="11" fill="none"/>
    <path fill="url(#red)" d="M86 56h88l-4 39q-2 23-23 23h-34q-21 0-23-23Z"/>
    <ellipse cx="130" cy="56" rx="44" ry="12" fill="#fff6d7"/>
    <ellipse cx="130" cy="57" rx="39" ry="9" fill="#683c31"/>
    <g class="gct-float">
      <rect x="107" y="46" width="19" height="14" rx="5" fill="url(#ice)" transform="rotate(16 117 53)"/>
      <rect x="134" y="42" width="21" height="17" rx="5" fill="#ffedd2" transform="rotate(-23 145 50)"/>
    </g>
    <g transform="translate(130 90)" stroke="#fff3d5" stroke-width="2.6" stroke-linecap="round">
      ${repeat(6,i=>`<path transform="rotate(${60*i})" d="M0 0V-17M-5-13 0-9 5-13" fill="none"/>`)}
    </g>
    <g class="gct-steam" transform="translate(130 28)">${heart}</g>`],
  ['再摇一摇铃铛','bell', `
    <g class="gct-ring">
      ${bell(119,27)+bell(141,-27)}
      <path fill="#267c5a" d="M130 38Q92-7 66 29L86 27 80 39Q107 51 130 38M130 38Q166-7 194 29L174 27 180 39Q153 51 130 38"/>
      <path fill="url(#red)" d="M130 38Q80-9 97 50L125 43 103 71 121 66 130 45 140 66 157 71 135 43 163 50Q180-9 130 38"/>
      <circle cx="130" cy="38" r="9" fill="#f25b48"/>
    </g>`],
  ['再点亮小屋','sparkle', `
    ${moon+hill+forest}
    ${smoke(155,40)}
    <path fill="#93503d" d="M148 44V32h14v32Z"/>
    <path stroke="#fff7e5" stroke-width="6" d="M146 34h18"/>
    <path fill="url(#red)" d="M89 66 130 31 171 66V119H89Z"/>
    <path stroke="#ffeacc" stroke-width="10" stroke-linejoin="round" stroke-linecap="round" fill="none" d="M80 71 130 28 180 71"/>
    <path fill="#234941" d="M120 118V91a10 10 0 0 1 20 0v27Z"/>
    <circle cx="135" cy="101" r="1.7" fill="#ffdb76"/>
    <g class="gct-window" fill="#ffe599">
      <circle cx="130" cy="61" r="9"/><path d="M95 81h18v19H95ZM147 81h18v19h-18Z"/>
    </g>
    <path stroke="#924832" stroke-width="2" d="M104 81v19m-9-10h18m43-9v19m-9-10h18m-35-48v18m-9-9h18"/>
    <path stroke="#fff7e5" stroke-width="5" stroke-linecap="round" d="M93 80h22m30 0h22m-80 38h86"/>
    ${tree(85,119,.88)}`],
  ['换一种极光','sparkle', `
    <g class="gct-aurora">
      <path fill="url(#lights)" d="M5 22Q65 41 110 17T255 24V71Q188 35 126 75T5 61Z"/>
      <path fill="url(#lights)" d="M18 45Q97 53 125 24T233 29V58Q167 41 128 89T18 82Z"/>
    </g>
    ${hill+forest+tree(95,112,.78)+tree(176,118,1.1)+tree(110,115,.49)+tree(147,117,.65)}
    ${star(75,29,.7)+star(184,44,.36)+star(145,15,.45)}`],
  ['和姜饼人跳舞','pop', `
    <ellipse cx="130" cy="125" rx="56" ry="6" fill="#051719"/>
    <g class="gct-dance">
      <path fill="#c77a40" stroke="#eeb164" stroke-width="3"
        d="M116 61A24 24 0 1 1 144 61L167 57C185 55 186 75 172 78L149 82 161 104C169 120 150 129 142 116L130 99 118 116C110 129 91 120 99 104L111 82 88 78C74 75 75 55 93 57Z"/>
      ${smile(130,41,'#4d2a21')}
      <path fill="none" stroke="#fff3d6" stroke-width="3" stroke-linecap="round"
        d="M95 62l-4 4 3 5-3 4M165 62l4 4-3 5 3 4M105 101l3 5 5-1 4 5M155 101l-3 5-5-1-4 5M113 32q5 4 11-2t11 0 11 0"/>
      <path fill="#c72635" d="M118 59 142 70V59L118 70Z"/>
      <circle cx="130" cy="77" r="4" fill="#fff6d4"/><circle cx="130" cy="89" r="4" fill="#005644"/>
    </g>`],
  ['再发一班列车','bell', `
    ${moon+hill+forest}
    <path stroke="#bd955c" stroke-width="3" d="M12 115H248"/>
    <g class="gct-train">
      ${carriage(31)+carriage(89)+smoke(204,71)}
      <path fill="url(#red)" d="M148 106V64h37v23h32v17l10 6h-79Z"/>
      <rect x="155" y="71" width="21" height="16" rx="3" fill="#ffe6ac"/>
      <path fill="#d49142" d="M199 90 196 73H212L209 90Z"/>
      <path stroke="#ffdf98" stroke-width="5" d="M143 63h46M28 105H220"/>
      ${repeat(7,i=>`<circle cx="${[40,73,98,132,161,188,211][i]}" cy="107" r="6" stroke="#be8851" stroke-width="3" fill="#30383b"/>`)}
    </g>`],
  ['再摇一次雪球','sparkle', `
    <g class="gct-globe">
      <circle cx="130" cy="61" r="51" fill="#6eccc4" fill-opacity=".15" stroke="#dbfbf3" stroke-width="1.8"/>
      <g clip-path="url(#orb)">
        ${tree(110,98,.7)+tree(152,100,.84)+tree(132,97,1.18)+star(132,26,.79)}
        <path fill="url(#ice)" d="M72 99Q118 83 186 97v21H72Z"/>
        ${repeat(32,i=>`<circle cx="${82+i*29%99}" cy="${i*19%91+14}" r="${i%3*.4+1}" fill="#fffbf1"
          class="gct-flake" style="animation-delay:-${i*.18}s"/>`)}
      </g>
      <path stroke="#fff" opacity=".7" stroke-width="5" stroke-linecap="round" fill="none" d="M88 58Q89 39 106 27"/>
      <path fill="url(#red)" d="M94 101h72l10 26H84Z"/>
      <path stroke="#f3d18c" stroke-width="4" stroke-linecap="round" d="M93 103h74m-85 24h96"/>
      ${star(130,115,.78)}
    </g>`],
  ['再寄一封信','carol', `
    <path fill="#dcab65" d="M74 64 130 18 186 64v61H74Z"/>
    <g class="gct-letter">
      <rect x="84" y="38" width="92" height="75" rx="4" fill="#fff6dc"/>
      <path stroke="#cbae7b" stroke-width="2" d="M100 67h60m-60 8h48"/>
      ${star(130,53,.85,'#cf493a')}
    </g>
    <path fill="#f7d99c" d="M74 64 130 97 186 64v61H74Z"/>
    <path fill="#f6e7bf" d="M74 125 130 86 186 125Z"/>
    <g transform="translate(130 95)">${heart}</g>
    <g class="gct-fly-heart"><g transform="translate(130 50)">${heart}</g></g>`],
]

const sky = [[20,51],[44,24],[30,86],[58,70],[79,42],[93,18],[104,93],
  [155,80],[187,12],[193,86],[218,42],[238,22],[234,72],[210,104],[54,111]]

function illustration(index, variant = 0) {
  const colors = [['#cf8bff','#5effc7'], ['#6ecaff','#ff9ba7'], ['#87ffbe','#86acff']]
  const [top,bottom] = colors[variant % colors.length]
  const id = 'gct' + (++serial) + '-'
  const svg = `<svg class="gct-art" viewBox="0 0 260 140" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="red" x2="25%" y2="100%">
        <stop stop-color="#ff7153"/><stop offset=".5" stop-color="#da423a"/><stop offset="1" stop-color="#94212d"/>
      </linearGradient>
      <linearGradient id="gold">
        <stop stop-color="#e59c43"/><stop offset=".37" stop-color="#fff0ad"/><stop offset="1" stop-color="#e6a849"/>
      </linearGradient>
      <radialGradient id="ice" cx=".32" cy=".25" r=".77">
        <stop stop-color="#fffef4"/><stop offset=".7" stop-color="#e7f6eb"/><stop offset="1" stop-color="#94c5c4"/>
      </radialGradient>
      <linearGradient id="lights" x2="0" y2="100%">
        <stop stop-color="${top}" stop-opacity="0"/><stop offset=".75" stop-color="${bottom}" stop-opacity=".73"/>
        <stop offset="1" stop-color="${bottom}" stop-opacity="0"/>
      </linearGradient>
      <clipPath id="orb"><circle cx="130" cy="61" r="49"/></clipPath>
    </defs>
    ${sky.map(([x,y],i)=>`<g class="gct-twinkle" style="animation-delay:-${i*.47}s">
      ${star(x,y,i%3===0?.43:.2)}</g>`).join('')}
    ${scenes[index][2]}
  </svg>`
  return svg.replaceAll('id="','id="'+id).replaceAll('url(#','url(#'+id)
}

const ascii = [
  ['一只戴礼帽的小雪人', String.raw`   ___
 _|___|_
  (• •)
 /(: :)\
(   :   )
 '-----'`],
  ['驯鹿在向你眨眼', String.raw`\|/   \|/
 \___/
 / ^ - \
(   o   )
 '-----'`],
  ['雪地里的小屋', String.raw`   *     ~
 *   /\  |_
    /  \_| |  *
   /____\__\
   | [] | +|
 ~~|____|__|~~`],
  ['一棵口袋圣诞树', String.raw`    *
   /.\
  /o..\
 /..o.*\
/_o__o__\
   | |`],
]
const jokes = [
  ['雪人最怕听到哪句话？','“你看起来瘦了！”'],
  ['圣诞树为什么这么会织毛衣？','因为它有一身松针。'],
  ['雪人为什么不想参加辩论？','它怕场面太热烈。'],
  ['驯鹿走丢了会变成什么？','一头迷鹿。'],
  ['雪花上班为什么总迟到？','因为它一路都在飘。'],
  ['圣诞老人最擅长哪门课？','化学。他总在研究怎么化雪。'],
]
function secret(panel,index,play) {
  if(index%3===0) {
    const [label,art] = ascii[Math.floor(index/3)]
    panel.innerHTML = `<pre class="gct-ascii" role="img" aria-label="${label}">${art}</pre>
      <span class="gct-caption">${label}</span>`
    return
  }
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'gct-action'
  if(index%3===1) {
    const lines = document.createElement('div')
    lines.setAttribute('aria-live','polite')
    let number = Math.floor(Math.random()*jokes.length)
    const tell = () => {
      const [question,answer] = jokes[number]
      lines.innerHTML = `<p class="gct-question">${question}</p><p class="gct-answer">${answer}</p>`
      number = (number + 1 + Math.floor(Math.random()*(jokes.length-1))) % jokes.length
    }
    tell()
    button.textContent = '再来一个冷笑话'
    button.onclick = () => { tell(); play('pop') }
    panel.append(lines)
  } else {
    const [sound,label] = [['carol','圣诞小调'],['bell','雪橇铃声'],['pop','姜饼蹦跳'],['sparkle','星光闪烁']][Math.floor(index/3)]
    const waves = document.createElement('div')
    waves.className = 'gct-waves'
    waves.setAttribute('aria-hidden','true')
    const bars = repeat(11,i=>`<i style="animation-delay:${i*.06}s"></i>`)
    waves.innerHTML = bars
    panel.append(waves)
    button.textContent = '▶　播放' + label
    button.onclick = () => {
      waves.innerHTML = bars
      button.textContent = '▶　重播' + label
      play(sound)
    }
  }
  panel.append(button)
}

export function renderSurprise(host, index, mode, play = () => {}) {
  const panel = document.createElement('div')
  panel.className = 'gct-mini gct-' + mode
  host.replaceChildren(panel)
  if(mode==='secret') return secret(panel,index,play)
  if(mode==='wish') {
    panel.innerHTML = illustration(index) + `<p class="gct-wish-line">${SURPRISES[index].wish.replace('，','，<br>')}</p>`
    return
  }
  const [label,sound] = scenes[index]
  let variant = 0
  const stage = document.createElement('button')
  stage.type = 'button'
  stage.className = 'gct-stage'
  const draw = () => {
    stage.innerHTML = illustration(index,variant++) + `<span class="gct-action">${label}</span>`
  }
  draw()
  stage.onclick = () => { draw(); play(sound) }
  panel.append(stage)
}
