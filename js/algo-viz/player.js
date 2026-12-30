// Step Controller + Playback Controller: 현재 단계 번호와 자동 재생만 관리함. DOM에 의존하지 않음.

export class Player {
  // onChange(index, prevIndex)는 단계가 바뀔 때마다, onPlayState(playing)는 재생 상태가 바뀔 때 호출됨
  constructor({ count = 0, interval = 1400, onChange = () => {}, onPlayState = () => {} } = {}) {
    this.count = count;
    this.index = 0;
    this.interval = interval;
    this.speed = 1;
    this.playing = false;
    this.timer = null;
    this.onChange = onChange;
    this.onPlayState = onPlayState;
  }

  get atEnd() {
    return this.index >= this.count - 1;
  }

  get delay() {
    return this.interval / this.speed;
  }

  // 새 실행 결과를 불러옴. 이전 단계가 없으므로 prevIndex는 null로 전달함
  load(count) {
    this.pause();
    this.count = count;
    this.index = 0;
    this.onChange(0, null);
  }

  goTo(k) {
    const next = Math.max(0, Math.min(this.count - 1, k));
    if (next === this.index) return;
    const prev = this.index;
    this.index = next;
    this.onChange(next, prev);
  }

  next() {
    this.goTo(this.index + 1);
  }

  prev() {
    this.goTo(this.index - 1);
  }

  reset() {
    this.pause();
    this.goTo(0);
  }

  play() {
    if (this.playing || this.count <= 1) return;
    if (this.atEnd) this.goTo(0);
    this.playing = true;
    this.onPlayState(true);
    this.schedule();
  }

  pause() {
    clearTimeout(this.timer);
    this.timer = null;
    if (!this.playing) return;
    this.playing = false;
    this.onPlayState(false);
  }

  toggle() {
    if (this.playing) this.pause();
    else this.play();
  }

  setSpeed(speed) {
    this.speed = speed;
    if (this.playing) {
      clearTimeout(this.timer);
      this.schedule();
    }
  }

  schedule() {
    this.timer = setTimeout(() => {
      this.next();
      if (this.atEnd) this.pause();
      else this.schedule();
    }, this.delay);
  }
}
