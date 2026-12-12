const SUPPORTED_SCHEMA = 1;
const SCRAPBOOK_TURN_DURATION_MS = 1300;
const SCRAPBOOK_TURN_EASING = 'cubic-bezier(0.45, 0.05, 0.35, 1)';

export function validateScrapbookConfig(payload) {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
        throw new Error('Scrapbook configuration must be a JSON object.');
    }
    if (payload.version !== SUPPORTED_SCHEMA) {
        throw new Error(`Unsupported scrapbook schema version: ${String(payload.version)}.`);
    }
    if (typeof payload.title !== 'string' || !payload.title.trim()) {
        throw new Error('Scrapbook title is required.');
    }
    if (!payload.presentation || typeof payload.presentation !== 'object') {
        throw new Error('Scrapbook presentation assets are required.');
    }

    for (const key of ['insideCover', 'titlePage', 'blankPage']) {
        const value = payload.presentation[key];
        if (typeof value !== 'string' || !/^assets\/scrapbook\/[^\r\n]+\.webp$/i.test(value)) {
            throw new Error(`Invalid or missing scrapbook presentation asset: ${key}.`);
        }
    }
    if (!Array.isArray(payload.pages)) {
        throw new Error('Scrapbook memory pages must be an array.');
    }

    const seen = new Set();
    payload.pages.forEach((page, index) => {
        if (!page || typeof page !== 'object') throw new Error(`Memory entry ${index + 1} is invalid.`);
        if (typeof page.id !== 'string' || !page.id.trim()) throw new Error(`Memory entry ${index + 1} requires an id.`);
        if (seen.has(page.id)) throw new Error(`Duplicate scrapbook memory id: ${page.id}.`);
        seen.add(page.id);
        if (typeof page.title !== 'string' || !page.title.trim()) throw new Error(`Memory ${page.id} requires a title.`);
        if (typeof page.image !== 'string' || !/^assets\/scrapbook\/[^\r\n]+\.webp$/i.test(page.image)) {
            throw new Error(`Memory ${page.id} has an invalid image path.`);
        }
        if (typeof page.description !== 'string' || !page.description.trim()) {
            throw new Error(`Memory ${page.id} requires an accessible description.`);
        }
        if (typeof page.enabled !== 'boolean') throw new Error(`Memory ${page.id} requires an enabled boolean.`);
        if (page.fullImage !== undefined) {
            if (typeof page.fullImage !== 'string' || !/^assets\/scrapbook\/photos\/[^\r\n]+\.webp$/i.test(page.fullImage)) {
                throw new Error(`Memory ${page.id} has an invalid fullImage path.`);
            }
        }
    });

    return payload;
}

export function getEnabledMemories(config) {
    return config.pages.filter((page) => page.enabled).map((page, index) => ({ ...page, memoryNumber: index + 1 }));
}

export function getDesktopSpreads(config) {
    const memories = getEnabledMemories(config);
    const spreads = [{ type: 'opening', left: { type: 'inside-cover' }, right: { type: 'title-page' } }];

    for (let index = 0; index < memories.length; index += 2) {
        spreads.push({
            type: 'memory',
            left: { type: 'memory', memory: memories[index] },
            right: index + 1 < memories.length ? { type: 'memory', memory: memories[index + 1] } : { type: 'blank' }
        });
    }

    spreads.push({ type: 'closing', left: { type: 'blank' }, right: { type: 'inside-back-cover' } });
    return spreads;
}

export function getMobileViews(config) {
    const memories = getEnabledMemories(config);
    return [{ type: 'title' }, ...memories.map((memory) => ({ type: 'memory', memory }))];
}

export function mapDesktopSpreadToMobile(spreadIndex, desktopSpreads, mobileViews) {
    if (!desktopSpreads.length) return 0;
    if (spreadIndex <= 0) return 0;
    if (spreadIndex >= desktopSpreads.length - 1) return mobileViews.length - 1;
    return Math.min(1 + (spreadIndex - 1) * 2, mobileViews.length - 1);
}

export function mapMobileViewToDesktop(mobileIndex, desktopSpreads) {
    if (!desktopSpreads.length) return 0;
    if (mobileIndex <= 0) return 0;
    const closingIndex = desktopSpreads.length - 1;
    if (mobileIndex >= closingIndex * 2) return closingIndex;
    return Math.min(1 + Math.floor((mobileIndex - 1) / 2), closingIndex - 1);
}

export class ScrapbookEngine {
    constructor(container, isActive = () => true) {
        this.container = container;
        this.isActive = isActive;
        this.config = null;
        this.desktopSpreads = [];
        this.mobileViews = [];
        this.mode = null;
        this.desktopIndex = 0;
        this.mobileIndex = 0;
        this.requestId = 0;
        this.photoViewer = null;
        // Page-turn animation state.
        this.isTurning = false;
        this.turnAnimation = null;
        this.turnId = 0;
    }

    async open() {
        this.cancelPageTurn();

        const requestId = ++this.requestId;
        this.renderLoading();

        try {
            const response = await fetch('./data/scrapbook.json', { headers: { Accept: 'application/json' } });
            if (!response.ok) throw new Error(`Scrapbook configuration unavailable (${response.status}).`);

            const config = validateScrapbookConfig(await response.json());
            if (requestId !== this.requestId || !this.isActive()) return;

            this.config = config;
            this.desktopSpreads = getDesktopSpreads(config);
            this.mobileViews = getMobileViews(config);
            this.desktopIndex = 0;
            this.mobileIndex = 0;
            this.applyMode();
            this.render();
        } catch (error) {
            if (requestId !== this.requestId) return;
            this.renderError(error instanceof Error ? error.message : 'The scrapbook could not be loaded.');
        }
    }

    close() {
        this.cancelPageTurn();
        ++this.requestId;
    }

    applyMode() {
        const nextMode = window.innerWidth >= 1024 && window.innerHeight >= 600 ? 'desktop' : 'mobile';
        if (nextMode === this.mode) return;

        if (this.mode === 'desktop') {
            this.mobileIndex = mapDesktopSpreadToMobile(this.desktopIndex, this.desktopSpreads, this.mobileViews);
        } else if (this.mode === 'mobile') {
            this.desktopIndex = mapMobileViewToDesktop(this.mobileIndex, this.desktopSpreads);
        }

        this.mode = nextMode;
    }

    handleResize() {
        if (!this.isActive() || !this.config) return;

        this.cancelPageTurn();

        const previousMode = this.mode;
        const nextMode = window.innerWidth >= 1024 && window.innerHeight >= 600 ? 'desktop' : 'mobile';

        if (previousMode === 'desktop' && nextMode === 'mobile') {
            this.mobileIndex = mapDesktopSpreadToMobile(this.desktopIndex, this.desktopSpreads, this.mobileViews);
        } else if (previousMode === 'mobile' && nextMode === 'desktop') {
            this.desktopIndex = mapMobileViewToDesktop(this.mobileIndex, this.desktopSpreads);
        }

        this.mode = nextMode;
        this.render();
    }

    /**
     * Cancel an active page turn without changing reading position.
     */
    cancelPageTurn() {
        this.turnId += 1;

        if (this.turnAnimation) {
            this.turnAnimation.cancel();
            this.turnAnimation = null;
        }

        this.container.querySelectorAll('.scrapbook__turn-layer').forEach(layer => layer.remove());
        const activeBook = this.container.querySelector('.scrapbook__book');
        activeBook?.classList.remove('scrapbook__book--turning');
        activeBook?.setAttribute('data-page-turn-state', 'idle');

        if (this.isTurning) {
            this.isTurning = false;
            this.render();
        }
    }

    previous() {
        return this.turnPage('previous');
    }

    next() {
        return this.turnPage('next');
    }

    /**
 * Controls the page-turn lifecycle.
 */
    async turnPage(direction) {
        if (!this.config || this.isTurning || this.photoViewer) return;

        if (direction !== 'previous' && direction !== 'next') return;

        const currentIndex = this.mode === 'desktop'
            ? this.desktopIndex
            : this.mobileIndex;

        const maximumIndex = this.mode === 'desktop'
            ? this.desktopSpreads.length - 1
            : this.mobileViews.length - 1;

        const offset = direction === 'next' ? 1 : -1;
        const targetIndex = currentIndex + offset;

        if (targetIndex < 0 || targetIndex > maximumIndex) return;
        const turnId = ++this.turnId;
        const book = this.container.querySelector('.scrapbook__book');
        if (!book) return;

        this.isTurning = true;
        book.setAttribute('data-page-turn-state', 'turning');

        try {
            const reducedMotion = window.matchMedia(
                '(prefers-reduced-motion: reduce)'
            ).matches;

            if (this.mode === 'desktop' && !reducedMotion) {
                await this.animateDesktopTurn(direction, targetIndex, book, turnId);
            }

            if (turnId !== this.turnId || this.container.querySelector('.scrapbook__book') !== book) return;

            if (direction === 'previous') {
                this.navigatePrevious();
            } else {
                this.navigateNext();
            }

        } catch (error) {
            if (turnId === this.turnId) {
                console.error('Scrapbook page turn failed:', error);
                if (this.container.querySelector('.scrapbook__book') === book) this.render();
            }

        } finally {
            if (turnId === this.turnId) {
                this.turnAnimation?.cancel();
                this.turnAnimation = null;
                book.querySelectorAll('.scrapbook__turn-layer').forEach(layer => layer.remove());
                book.classList.remove('scrapbook__book--turning');
                book.setAttribute('data-page-turn-state', 'idle');
                this.isTurning = false;
            }
        }
    }

    attachDecorativeFold(page, direction) {
        if (!page) return;

        if (page.classList.contains('scrapbook__page--cover')) {
            return;
        }

        const fold = document.createElement('span');

        fold.className =
            `scrapbook__fold scrapbook__fold--${direction}`;

        fold.setAttribute('aria-hidden', 'true');

        page.append(fold);
    }

    createSegmentedSheet(frontPage, backPage, width, height) {
        const segmentCount = 16;
        const segmentWidth = width / segmentCount;

        const segments = document.createElement('div');
        segments.className = 'scrapbook__turn-segments';

        for (let index = 0; index < segmentCount; index++) {
            const segment = document.createElement('div');
            segment.className = 'scrapbook__turn-segment';

            const leftOverlap = index > 0 ? 1 : 0;
            const rightOverlap = index < segmentCount - 1 ? 1 : 0;

            segment.style.width = `${segmentWidth + leftOverlap + rightOverlap}px`;
            segment.style.height = `${height}px`;
            segment.style.left = `${index * segmentWidth - leftOverlap}px`;
            segment.style.transformOrigin = `${leftOverlap}px center`;

            segment.dataset.segment = String(index);

            // Front-facing artwork.
            const front = document.createElement('div');

            front.className =
                'scrapbook__segment-face scrapbook__segment-face--front';

            const frontArtwork = frontPage.cloneNode(true);

            frontArtwork.style.width = `${width}px`;
            frontArtwork.style.height = `${height}px`;
            frontArtwork.style.left = `${-index * segmentWidth + leftOverlap}px`;

            front.append(frontArtwork);

            // Reverse-facing artwork.
            const back = document.createElement('div');

            back.className =
                'scrapbook__segment-face scrapbook__segment-face--back';

            const backArtwork = backPage.cloneNode(true);

            const reverseIndex = segmentCount - 1 - index;

            backArtwork.style.width = `${width}px`;
            backArtwork.style.height = `${height}px`;
            backArtwork.style.left = `${-reverseIndex * segmentWidth + rightOverlap}px`;

            back.append(backArtwork);

            segment.append(front, back);
            segments.append(segment);
        }

        return segments;
    }

    updateBindingHoles(book, current, target, progress) {
        const appearStart = 0.85;
        const appearEnd = 0.98;

        const disappearStart = 0.02;
        const disappearEnd = 0.15;

        const isParchment = surface =>
            surface.type !== 'inside-cover' &&
            surface.type !== 'inside-back-cover';

        for (const side of ['left', 'right']) {
            const currentVisible = isParchment(current[side]);
            const targetVisible = isParchment(target[side]);

            let opacity;

            if (currentVisible === targetVisible) {
                opacity = currentVisible ? 1 : 0;
            } else if (targetVisible) {
                opacity = Math.max(0, Math.min(1,
                    (progress - appearStart) /
                    (appearEnd - appearStart)
                ));
            } else {
                opacity = 1 - Math.max(0, Math.min(1,
                    (progress - disappearStart) /
                    (disappearEnd - disappearStart)
                ));
            }

            book.querySelectorAll(
                `.scrapbook__ring-hole--${side}`
            ).forEach(hole => {
                hole.style.opacity = String(opacity);
            });
        }
    }

    updatePaperShadow(shadow, progress, forward) {
        const maximumOpacity = 0.55;
        const maximumBlur = 14;
        const maximumOffset = 16;

        const lift = Math.sin(progress * Math.PI);
        const projection = Math.cos(progress * Math.PI);

        const opacity = lift * maximumOpacity;
        const blur = 2 + lift * maximumBlur;
        const offset = lift * maximumOffset;

        shadow.style.opacity = String(opacity);
        shadow.style.filter = `blur(${blur}px)`;

        shadow.style.transform = `
        translateY(${offset}px)
        scaleX(${projection})
    `;
    }

    updatePaperLighting(segments, progress, forward) {
        const maximumIntensity = 0.65;

        const intensity =
            Math.sin(progress * Math.PI) * maximumIntensity;

        segments.style.setProperty(
            '--paper-light-intensity',
            String(intensity)
        );

        segments.style.setProperty(
            '--paper-light-front-direction',
            forward ? '90deg' : '270deg'
        );

        segments.style.setProperty(
            '--paper-light-back-direction',
            forward ? '270deg' : '90deg'
        );
    }

    applyPaperCurvature(segments, sheetWidth, progress, forward) {
        const strips = segments.children;
        const segmentCount = strips.length;
        const segmentWidth = sheetWidth / segmentCount;

        const maximumCurvature = 35;
        const curvature = Math.sin(progress * Math.PI)
            * maximumCurvature;

        const positions = [];

        let x = 0;
        let z = 0;

        for (let index = 0; index < segmentCount; index++) {
            const distance = forward
                ? index / (segmentCount - 1)
                : (segmentCount - 1 - index) / (segmentCount - 1);

            const angle = (forward ? -1 : 1)
                * curvature * distance;

            const radians = angle * Math.PI / 180;

            positions.push({ x, z, angle });

            x += segmentWidth * Math.cos(radians);
            z -= segmentWidth * Math.sin(radians);
        }

        const offsetX = forward ? 0 : sheetWidth - x;
        const offsetZ = forward ? 0 : -z;

        for (let index = 0; index < segmentCount; index++) {
            const position = positions[index];

            strips[index].style.transform = `
            translate3d(
                ${position.x + offsetX - index * segmentWidth}px,
                0,
                ${position.z + offsetZ}px
            )
            rotateY(${position.angle}deg)
        `;
        }
    }

    async animateDesktopTurn(direction, targetIndex, book, turnId) {
        const forward = direction === 'next';

        const sourcePosition = forward ? 'right' : 'left';
        const destinationPosition = forward ? 'left' : 'right';

        const spread = book.querySelector('.scrapbook__spread--desktop');

        const sourcePage = spread?.querySelector(
            `.scrapbook__page--${sourcePosition}`
        );

        const destinationPage = spread?.querySelector(
            `.scrapbook__page--${destinationPosition}`
        );

        if (!spread || !sourcePage || !destinationPage) return;

        const current = this.desktopSpreads[this.desktopIndex];
        const target = this.desktopSpreads[targetIndex];

        const sourceRect = sourcePage.getBoundingClientRect();
        const destinationRect = destinationPage.getBoundingClientRect();
        const bookRect = book.getBoundingClientRect();

        // Calculate the physical binding position.
        const pivot = forward
            ? (destinationRect.right + sourceRect.left) / 2
            : (sourceRect.right + destinationRect.left) / 2;

        const sheetWidth = forward
            ? sourceRect.right - pivot
            : pivot - sourceRect.left;

        // Independent animation layer above the scrapbook.
        const layer = document.createElement('div');
        layer.className = 'scrapbook__turn-layer';
        layer.setAttribute('aria-hidden', 'true');
        layer.inert = true;

        const sheet = document.createElement('div');
        sheet.className = 'scrapbook__turn-sheet';

        sheet.style.width = `${sheetWidth}px`;
        sheet.style.height = `${sourceRect.height}px`;

        sheet.style.top = `${sourceRect.top - bookRect.top - book.clientTop
            }px`;

        sheet.style.left = `${(forward ? pivot : sourceRect.left)
            - bookRect.left - book.clientLeft
            }px`;

        sheet.style.transformOrigin = forward
            ? 'left center'
            : 'right center';

        // Front of the physical sheet.
        const front = document.createElement('div');
        front.className =
            'scrapbook__turn-face scrapbook__turn-face--front';

        const frontPage = this.createSurface(
            current[sourcePosition],
            sourcePosition
        );

        front.append(frontPage);

        // Reverse of the same physical sheet.
        const back = document.createElement('div');
        back.className =
            'scrapbook__turn-face scrapbook__turn-face--back';

        const backPage = this.createSurface(
            target[destinationPosition],
            destinationPosition
        );

        back.append(backPage);

        this.attachDecorativeFold(
            frontPage,
            forward ? 'next' : 'previous'
        );

        this.attachDecorativeFold(
            backPage,
            forward ? 'previous' : 'next'
        );

        const segments = this.createSegmentedSheet(
            frontPage,
            backPage,
            sheetWidth,
            sourceRect.height
        );

        sheet.append(segments);

        // Independent projected paper shadow.
        const shadow = document.createElement('div');
        shadow.className = 'scrapbook__turn-shadow';

        shadow.style.width = `${sheetWidth}px`;
        shadow.style.height = `${sourceRect.height}px`;

        shadow.style.top = sheet.style.top;
        shadow.style.left = sheet.style.left;

        shadow.style.transformOrigin = forward
            ? 'left center'
            : 'right center';

        layer.append(shadow, sheet);

        // Prepare the next page beneath the turning sheet.
        const revealedPage = this.createSurface(
            target[sourcePosition],
            sourcePosition
        );

        const revealedHasNavigation = forward
            ? targetIndex < this.desktopSpreads.length - 1
            : targetIndex > 0;

        if (revealedHasNavigation) {
            this.attachDecorativeFold(
                revealedPage,
                forward ? 'next' : 'previous'
            );
        }

        // Decode upcoming artwork before starting the animation.
        const images = [
            ...layer.querySelectorAll('img'),
            ...revealedPage.querySelectorAll('img')
        ];

        await Promise.allSettled(
            images.map(image => image.decode())
        );

        if (turnId !== this.turnId || this.container.querySelector('.scrapbook__book') !== book) return;

        this.updateBindingHoles(book, current, target, 0);

        sourcePage.replaceWith(revealedPage);

        book.classList.add('scrapbook__book--turning');
        book.append(layer);

        const rotation = forward ? -180 : 180;

        this.turnAnimation = sheet.animate(
            [
                { transform: 'rotateY(0deg)' },
                { transform: `rotateY(${rotation}deg)` }
            ],
            {
                duration: SCRAPBOOK_TURN_DURATION_MS,
                easing: SCRAPBOOK_TURN_EASING,
                fill: 'forwards'
            }
        );

        const animation = this.turnAnimation;

        const updateCurvature = () => {
            if (this.turnAnimation !== animation) return;

            if (animation.playState !== 'running') return;

            const timing = animation.effect.getComputedTiming();
            const progress = timing.progress ?? 0;

            this.updateBindingHoles(
                book,
                current,
                target,
                progress
            );

            this.applyPaperCurvature(
                segments,
                sheetWidth,
                progress,
                forward
            );

            this.updatePaperLighting(
                segments,
                progress,
                forward
            );

            this.updatePaperShadow(
                shadow,
                progress,
                forward
            );

            requestAnimationFrame(updateCurvature);
        };

        requestAnimationFrame(updateCurvature);

        await animation.finished;
    }

    navigatePrevious() {
        if (this.mode === 'desktop' && this.desktopIndex > 0) {
            this.desktopIndex -= 1;
            this.mobileIndex = mapDesktopSpreadToMobile(this.desktopIndex, this.desktopSpreads, this.mobileViews);
        } else if (this.mode === 'mobile' && this.mobileIndex > 0) {
            this.mobileIndex -= 1;
            this.desktopIndex = mapMobileViewToDesktop(this.mobileIndex, this.desktopSpreads);
        }
        this.render();
    }

    navigateNext() {
        if (this.mode === 'desktop') {
            if (this.desktopIndex < this.desktopSpreads.length - 1) {
                this.desktopIndex += 1;
                this.mobileIndex = mapDesktopSpreadToMobile(this.desktopIndex, this.desktopSpreads, this.mobileViews);
            }
        } else if (this.mobileIndex < this.mobileViews.length - 1) {
            this.mobileIndex += 1;
            this.desktopIndex = mapMobileViewToDesktop(this.mobileIndex, this.desktopSpreads);
        }
        this.render();
    }

    renderLoading() {
        this.container.replaceChildren();
        const status = document.createElement('p');
        status.className = 'scrapbook__state';
        status.setAttribute('role', 'status');
        status.textContent = 'Loading scrapbook…';
        this.container.append(status);
    }

    renderError(message) {
        this.container.replaceChildren();
        const status = document.createElement('p');
        status.className = 'scrapbook__state scrapbook__state--error';
        status.setAttribute('role', 'alert');
        status.textContent = `Could not open the scrapbook. ${message}`;
        this.container.append(status);
    }

    render() {
        if (!this.config) return;

        this.container.replaceChildren();
        const root = document.createElement('section');
        root.className = 'scrapbook';

        const book = document.createElement('div');
        book.className = 'scrapbook__book';
        book.setAttribute('data-page-turn-state', 'idle');

        // Calculate physical paper distribution.
        if (this.mode === 'desktop') {
            const maximum = Math.max(1, this.desktopSpreads.length - 1);
            const progress = this.desktopIndex / maximum;

            book.style.setProperty('--stack-left', progress);
            book.style.setProperty('--stack-right', 1 - progress);
        }

        // Three-layer SVG leather stitching.
        const stitching = document.createElementNS(
            'http://www.w3.org/2000/svg',
            'svg'
        );

        stitching.setAttribute('class', 'scrapbook__stitching');
        stitching.setAttribute('aria-hidden', 'true');
        stitching.setAttribute('focusable', 'false');

        stitching.innerHTML = `
        <rect class="scrapbook__stitching-shadow" />
        <rect class="scrapbook__stitching-thread" />
        <rect class="scrapbook__stitching-highlight" />
    `;

        const lining = document.createElement('div');
        lining.className = 'scrapbook__lining';
        const liningImage = document.createElement('img');
        liningImage.className = 'scrapbook__lining-image';
        liningImage.src = this.config.presentation.insideCover;
        liningImage.alt = '';
        liningImage.setAttribute('aria-hidden', 'true');
        lining.append(liningImage);

        const pageStack = document.createElement('div');
        pageStack.className = 'scrapbook__page-stack';

        const spread = document.createElement('div');
        spread.className = this.mode === 'desktop'
            ? 'scrapbook__spread scrapbook__spread--desktop'
            : 'scrapbook__spread scrapbook__spread--mobile';

        const enabledCount = getEnabledMemories(this.config).length;
        if (enabledCount === 0) {
            const empty = document.createElement('p');
            empty.className = 'scrapbook__state';
            empty.textContent = 'No memories have been published in this scrapbook yet.';
            root.append(empty);
        }

        const status = document.createElement('p');
        status.className = 'scrapbook__status';
        status.setAttribute('aria-live', 'polite');

        if (this.mode === 'desktop') {
            const current = this.desktopSpreads[this.desktopIndex];
            spread.append(this.createSurface(current.left, 'left'), this.createSurface(current.right, 'right'));
            if (current.type === 'opening') status.textContent = 'Opening spread';
            else if (current.type === 'closing') status.textContent = 'Closing spread';
            else status.textContent = `Memory spread ${this.desktopIndex}`;
        } else {
            const current = this.mobileViews[this.mobileIndex];
            const surface = current.type === 'title'
                ? { type: 'title-page' }
                : { type: 'memory', memory: current.memory };
            spread.append(this.createSurface(surface, 'page'));
            status.textContent = current.type === 'title'
                ? 'Title page'
                : `Memory page ${current.memory.memoryNumber} of ${enabledCount}`;
        }

        pageStack.append(spread);

        const spine = document.createElement('div');
        spine.className = 'scrapbook__spine';
        spine.setAttribute('aria-hidden', 'true');

        const rings = document.createElement('div');
        rings.className = 'scrapbook__rings';
        rings.setAttribute('aria-hidden', 'true');
        for (let index = 0; index < 5; index += 1) {
            const ring = document.createElement('span');
            ring.className = 'scrapbook__ring';

            const leftHole = document.createElement('span');
            leftHole.className = 'scrapbook__ring-hole scrapbook__ring-hole--left';

            const rightHole = document.createElement('span');
            rightHole.className = 'scrapbook__ring-hole scrapbook__ring-hole--right';

            ring.append(leftHole, rightHole);
            rings.append(ring);
        }

        const previous = document.createElement('button');
        previous.type = 'button';
        previous.className = 'scrapbook__corner scrapbook__corner--previous';
        previous.setAttribute('aria-label', 'Turn to previous scrapbook spread or page');
        previous.disabled = this.mode === 'desktop' ? this.desktopIndex === 0 : this.mobileIndex === 0;
        previous.addEventListener('click', () => this.previous());

        const next = document.createElement('button');
        next.type = 'button';
        next.className = 'scrapbook__corner scrapbook__corner--next';
        next.setAttribute('aria-label', 'Turn to next scrapbook spread or page');
        const maximum = this.mode === 'desktop' ? this.desktopSpreads.length - 1 : this.mobileViews.length - 1;
        const currentIndex = this.mode === 'desktop' ? this.desktopIndex : this.mobileIndex;
        next.disabled = currentIndex >= maximum;
        next.addEventListener('click', () => this.next());

        // Separate decorative folds from interactive navigation.
        const attachNavigation = (page, button, direction) => {
            if (!button.disabled) {
                const fold = document.createElement('span');

                fold.className =
                    `scrapbook__fold scrapbook__fold--${direction}`;

                fold.setAttribute('aria-hidden', 'true');

                page.append(fold);
            }

            page.append(button);
        };

        if (this.mode === 'desktop') {
            attachNavigation(
                spread.querySelector('.scrapbook__page--left'),
                previous,
                'previous'
            );

            attachNavigation(
                spread.querySelector('.scrapbook__page--right'),
                next,
                'next'
            );
        } else {
            const page = spread.querySelector('.scrapbook__page--page');

            attachNavigation(page, previous, 'previous');
            attachNavigation(page, next, 'next');
        }

        book.append(
            lining,
            pageStack,
            stitching,
            spine,
            rings,
            status
        );
        root.append(book);
        this.container.append(root);

        root.addEventListener('keydown', (event) => {
            if (this.photoViewer) return;
            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                this.previous();
            } else if (event.key === 'ArrowRight') {
                event.preventDefault();
                this.next();
            }
        });
    }

    createSurface(surface, position) {
        const page = document.createElement('figure');
        page.className = `scrapbook__page scrapbook__page--${position}`;

        // Independent parchment surface beneath navigation curls.
        const paper = document.createElement('div');
        paper.className = 'scrapbook__paper';

        page.append(paper);

        let src = null;
        let alt = '';
        let pageNumber = null;

        if (surface.type === 'inside-cover' || surface.type === 'inside-back-cover') {
            page.classList.add('scrapbook__page--cover');
            src = this.config.presentation.insideCover;
            alt = 'Inside cover of Vespor’s scrapbook';
        } else if (surface.type === 'title-page') {
            src = this.config.presentation.titlePage;
            alt = `${this.config.title}, the scrapbook title page`;
        } else if (surface.type === 'blank') {
            src = this.config.presentation.blankPage;
            alt = 'Blank scrapbook parchment page';
        } else if (surface.type === 'memory') {
            src = surface.memory.image;
            alt = surface.memory.description;
            pageNumber = surface.memory.memoryNumber;
        }

        const image = document.createElement('img');
        image.className = 'scrapbook__image';
        image.src = src;
        image.alt = alt;
        image.loading = 'eager';

        const fallback = document.createElement('span');
        fallback.className = 'scrapbook__image-fallback';
        fallback.textContent = alt;
        fallback.hidden = true;

        image.addEventListener('load', () => { fallback.hidden = true; });
        image.addEventListener('error', () => {
            image.hidden = true;
            fallback.hidden = false;
        });

        paper.append(image, fallback);
        if (pageNumber !== null) {
            const pageNumberEl = document.createElement('span');
            pageNumberEl.className = 'scrapbook__page-number';
            pageNumberEl.textContent = String(pageNumber).padStart(2, '0');
            paper.append(pageNumberEl);
        }

        if (surface.type === 'memory') {
            image.setAttribute('role', 'button');
            image.tabIndex = 0;
            image.setAttribute('aria-label', `Enlarge photograph: ${surface.memory.title}`);
            image.classList.add('scrapbook__image--interactive');

            const openPhoto = () => this.openPhotoViewer(surface.memory, image);
            image.addEventListener('click', openPhoto);
            image.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    openPhoto();
                }
            });
        }

        return page;
    }

    openPhotoViewer(memory, origin) {
        if (this.photoViewer || this.isTurning) return;

        const overlay = document.createElement('div');
        overlay.className = 'scrapbook-photo-viewer';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', memory.title);

        const close = document.createElement('button');
        close.type = 'button';
        close.className = 'scrapbook-photo-viewer__close';
        close.setAttribute('aria-label', `Close enlarged photograph: ${memory.title}`);
        close.textContent = '×';

        const photo = document.createElement('img');
        photo.className = 'scrapbook-photo-viewer__image';
        photo.alt = memory.description;
        photo.src = memory.fullImage || memory.image;

        photo.addEventListener('error', () => {
            if (photo.src.endsWith(memory.image)) return;
            photo.src = memory.image;
        });

        overlay.append(photo, close);
        this.container.closest('.viewer')?.append(overlay);

        this.photoViewer = { element: overlay, previousFocus: origin };

        const closePhoto = () => this.closePhotoViewer();
        close.addEventListener('click', closePhoto);
        photo.addEventListener('click', closePhoto);
        overlay.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                closePhoto();
            }
        });

        close.focus();
    }

    closePhotoViewer() {
        if (!this.photoViewer) return;
        const previousFocus = this.photoViewer.previousFocus;
        this.photoViewer.element.remove();
        this.photoViewer = null;
        if (previousFocus instanceof HTMLElement) previousFocus.focus();
    }
}

