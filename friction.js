// Holds the first screen in place: scrolling past it takes a deliberate pull,
// then the page glides to the next section.
class ScrollFriction {
    constructor(selector, { resistance = 320 } = {}) {
        this.selector = selector;
        this.resistance = resistance;
        this.pull = 0;
        this.offset = 0;
        this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
        // Desktop only: on touch screens the whole first screen fits, so holding
        // it back would block the very first swipe.
        this.desktop = matchMedia('(min-width: 1025px)');

        window.addEventListener('wheel', (e) => {
            const delta = e.deltaMode === WheelEvent.DOM_DELTA_LINE ? e.deltaY * 16 : e.deltaY;
            if (this.absorb(delta)) e.preventDefault();
        }, { passive: false });
        window.addEventListener('touchstart', (e) => {
            this.touchY = e.touches[0].clientY;
        }, { passive: true });
        window.addEventListener('touchmove', (e) => {
            const y = e.touches[0].clientY;
            const delta = this.touchY - y;
            this.touchY = y;
            if (this.absorb(delta)) e.preventDefault();
        }, { passive: false });
        window.addEventListener('scroll', () => {
            if (window.scrollY < this.edge - 1) this.gliding = false;
        }, { passive: true });
    }

    get screen() {
        return document.querySelector(this.selector);
    }

    // Scroll position where the bottom of the first screen meets the viewport's.
    get edge() {
        const screen = this.screen;
        if (!screen) return Infinity;
        const bottom = screen.getBoundingClientRect().bottom + this.offset;
        return Math.max(0, bottom + window.scrollY - window.innerHeight);
    }

    // True when the scroll was held back.
    absorb(delta) {
        if (!this.desktop.matches) return false;
        const edge = this.edge;
        if (this.gliding || delta <= 0 || window.scrollY > edge + 1) return false;
        if (window.scrollY + delta < edge) return false;

        this.pull += delta;
        if (this.pull >= this.resistance) {
            this.release();
        } else {
            window.scrollTo(0, edge);
            this.stretch();
        }
        return true;
    }

    stretch() {
        clearTimeout(this.relaxTimer);
        this.relaxTimer = setTimeout(() => this.relax(), 350);
        if (this.reducedMotion) return;
        this.offset = Math.min(48, this.pull * 0.2);
        this.screen.style.transition = 'none';
        this.screen.style.transform = `translateY(${-this.offset}px)`;
    }

    relax() {
        this.pull = 0;
        this.offset = 0;
        const screen = this.screen;
        if (!screen) return;
        screen.style.transition = 'transform 300ms cubic-bezier(0.2, 0, 0, 1)';
        screen.style.transform = '';
    }

    release() {
        clearTimeout(this.relaxTimer);
        this.relax();
        this.gliding = true;
        this.screen.nextElementSibling?.scrollIntoView({ behavior: this.reducedMotion ? 'auto' : 'smooth' });
    }
}
