import type {
    ImageCropperFlip,
    ImageCropperHandlePosition,
    ImageCropperPoint,
    ImageCropperRect,
    ImageCropperShape,
    ImageCropperSize,
} from "./ImageCropper.types";

// The handles a selection is resized by, named after the compass point each stands at and given
// in the order they are drawn: from the top-left corner round to the left edge
export const IMAGE_CROPPER_HANDLES: ImageCropperHandlePosition[] = [
    "nw",
    "n",
    "ne",
    "e",
    "se",
    "s",
    "sw",
    "w",
];

export const ORIGIN: ImageCropperPoint = { x: 0, y: 0 };

export const EMPTY_SIZE: ImageCropperSize = { width: 0, height: 0 };

export const EMPTY_RECT: ImageCropperRect = { x: 0, y: 0, width: 0, height: 0 };

// How far apart two ratios can be and still be read as the same, so a selection that came out a
// hair off the ratio it was asked for, from rounding, is not resized again for it
const ASPECT_RATIO_TOLERANCE = 0.001;

// How much of the viewport a selection drawn for itself takes up: enough to show what will be
// kept, and enough room around it to show what will not
const DEFAULT_VIEWPORT_FILL = 0.8;

// Held between the two, with the upper bound winning where they cross. Something that is not a
// number is taken as nought, so a measurement gone wrong lands at an edge rather than nowhere
const clamp = (value: number, low: number, high: number) =>
    Math.min(Math.max(Number.isNaN(value) ? 0 : value, low), high);

/* Points and boxes */

export const clampPoint = (
    point: ImageCropperPoint,
    low: ImageCropperPoint,
    high: ImageCropperPoint,
): ImageCropperPoint => ({
    x: clamp(point.x, low.x, high.x),
    y: clamp(point.y, low.y, high.y),
});

export const addPoints = (one: ImageCropperPoint, other: ImageCropperPoint): ImageCropperPoint => ({
    x: one.x + other.x,
    y: one.y + other.y,
});

export const subtractPoints = (
    one: ImageCropperPoint,
    other: ImageCropperPoint,
): ImageCropperPoint => ({
    x: one.x - other.x,
    y: one.y - other.y,
});

// How far apart two fingers are, which is what a pinch is read from
export const getDistance = (one: ImageCropperPoint, other: ImageCropperPoint) =>
    Math.hypot(one.x - other.x, one.y - other.y);

// The point halfway between two fingers, measured from the origin given rather than the page's
export const getMidpoint = (
    one: ImageCropperPoint,
    other: ImageCropperPoint,
    origin: ImageCropperPoint = ORIGIN,
): ImageCropperPoint => ({
    x: (one.x + other.x) / 2 - origin.x,
    y: (one.y + other.y) / 2 - origin.y,
});

export const getCenter = (rect: ImageCropperRect): ImageCropperPoint => ({
    x: rect.x + rect.width / 2,
    y: rect.y + rect.height / 2,
});

// Whether a box has any room inside it, which a viewport that has not been laid out, an image
// that has not loaded and a selection that has not been drawn all lack
export const isVisibleSize = (size: ImageCropperSize) => size.width > 0 && size.height > 0;

export const isSameSize = (one: ImageCropperSize, other: ImageCropperSize) =>
    one.width === other.width && one.height === other.height;

export const isSameRect = (one: ImageCropperRect, other: ImageCropperRect) =>
    one.x === other.x && one.y === other.y && isSameSize(one, other);

// A rect worked out from something that was not a number, or that ran off to infinity, is not
// one the selection can be drawn at
export const isValidRect = (rect: ImageCropperRect) =>
    [rect.x, rect.y, rect.width, rect.height].every(Number.isFinite);

export const isAspectRatioEqual = (one: number, other: number) =>
    Math.abs(one - other) < ASPECT_RATIO_TOLERANCE;

// What a selection is read out as: whole pixels, since nobody is told a selection is a third of a
// pixel from the edge
export const roundRect = (rect: ImageCropperRect): ImageCropperRect => ({
    x: Math.round(rect.x),
    y: Math.round(rect.y),
    width: Math.round(rect.width),
    height: Math.round(rect.height),
});

export const scaleRect = (rect: ImageCropperRect, scale: ImageCropperPoint): ImageCropperRect => ({
    x: rect.x * scale.x,
    y: rect.y * scale.y,
    width: rect.width * scale.x,
    height: rect.height * scale.y,
});

// The furthest a box of this size can be moved before it runs off the viewport's far edges
export const getMaxPosition = (
    size: ImageCropperSize,
    viewport: ImageCropperSize,
): ImageCropperPoint => ({
    x: Math.max(0, viewport.width - size.width),
    y: Math.max(0, viewport.height - size.height),
});

// A box of this size stood in the middle of the viewport
export const centerInViewport = (
    size: ImageCropperSize,
    viewport: ImageCropperSize,
): ImageCropperPoint => ({
    x: Math.max(0, (viewport.width - size.width) / 2),
    y: Math.max(0, (viewport.height - size.height) / 2),
});

// A box of this size stood around the point given, as far as the viewport lets it
export const centerOnPoint = (
    size: ImageCropperSize,
    center: ImageCropperPoint,
    viewport: ImageCropperSize,
): ImageCropperPoint =>
    clampPoint(
        { x: center.x - size.width / 2, y: center.y - size.height / 2 },
        ORIGIN,
        getMaxPosition(size, viewport),
    );

/* Handles */

// Which of the selection's sides a handle takes hold of. A corner takes hold of two
export const isLeftHandle = (position: ImageCropperHandlePosition) =>
    position === "w" || position === "nw" || position === "sw";

export const isRightHandle = (position: ImageCropperHandlePosition) =>
    position === "e" || position === "ne" || position === "se";

export const isTopHandle = (position: ImageCropperHandlePosition) =>
    position === "n" || position === "nw" || position === "ne";

export const isBottomHandle = (position: ImageCropperHandlePosition) =>
    position === "s" || position === "sw" || position === "se";

const isCornerHandle = (position: ImageCropperHandlePosition) =>
    (isLeftHandle(position) || isRightHandle(position)) &&
    (isTopHandle(position) || isBottomHandle(position));

// A handle on the left or right edge, which only ever moves sideways
const isSideHandle = (position: ImageCropperHandlePosition) =>
    (isLeftHandle(position) || isRightHandle(position)) &&
    !(isTopHandle(position) || isBottomHandle(position));

// A handle on the top or bottom edge, which only ever moves up and down
const isEndHandle = (position: ImageCropperHandlePosition) =>
    (isTopHandle(position) || isBottomHandle(position)) &&
    !(isLeftHandle(position) || isRightHandle(position));

/* Sizes */

// A circle is only ever as wide as it is tall, whatever ratio it was given
export const resolveAspectRatio = (shape: ImageCropperShape, aspectRatio: number | undefined) =>
    shape === "circle" ? 1 : aspectRatio;

const hasAspectRatio = (aspectRatio: number | undefined): aspectRatio is number =>
    typeof aspectRatio === "number" && aspectRatio > 0;

type SizeLimits = {
    minWidth: number;
    minHeight: number;
    maxWidth: number;
    maxHeight: number;
};

// The smallest and largest the selection can be, worked out against the viewport it stands in and
// the ratio it is held to. Nothing can be larger than the viewport, the largest is never let below
// the smallest, and a ratio narrows both to the sizes that can actually be drawn at it
const resolveSizeLimits = (
    minSize: ImageCropperSize,
    maxSize: ImageCropperSize,
    viewport: ImageCropperSize,
    aspectRatio: number | undefined,
): SizeLimits => {
    let minWidth = Math.min(minSize.width, viewport.width);
    let minHeight = Math.min(minSize.height, viewport.height);

    let maxWidth = Number.isFinite(maxSize.width) ? maxSize.width : viewport.width;
    let maxHeight = Number.isFinite(maxSize.height) ? maxSize.height : viewport.height;

    maxWidth = Math.max(minWidth, Math.min(maxWidth, viewport.width));
    maxHeight = Math.max(minHeight, Math.min(maxHeight, viewport.height));

    if (!hasAspectRatio(aspectRatio)) {
        return { minWidth, minHeight, maxWidth, maxHeight };
    }

    const minWidthAtRatio = Math.max(minWidth, minHeight * aspectRatio);

    minWidth = Math.min(minWidthAtRatio, viewport.width);
    minHeight = Math.min(minWidthAtRatio / aspectRatio, viewport.height);

    let widthAtRatio = Math.min(maxWidth, maxHeight * aspectRatio, viewport.width);
    let heightAtRatio = widthAtRatio / aspectRatio;

    if (heightAtRatio > maxHeight || heightAtRatio > viewport.height) {
        heightAtRatio = Math.min(maxHeight, viewport.height);
        widthAtRatio = heightAtRatio * aspectRatio;
    }

    return {
        minWidth,
        minHeight,
        maxWidth: Math.max(minWidth, Math.min(widthAtRatio, viewport.width)),
        maxHeight: Math.max(minHeight, Math.min(heightAtRatio, viewport.height)),
    };
};

// The size nearest the one asked for that keeps to the ratio and the limits. It is worked out
// twice, once led by the width and once by the height, and whichever lands closer to what was
// asked for is kept, so a selection that cannot have both does not jump to some other size
const clampToAspectRatio = (
    size: ImageCropperSize,
    limits: SizeLimits,
    viewport: ImageCropperSize,
    aspectRatio: number,
): ImageCropperSize => {
    const { minWidth, minHeight, maxWidth, maxHeight } = limits;

    const fromHeight = (height: number): ImageCropperSize => {
        const width = Math.min(clamp(height * aspectRatio, minWidth, maxWidth), viewport.width);

        return { width, height: width / aspectRatio };
    };

    const ledByWidth = (): ImageCropperSize => {
        const width = Math.min(clamp(size.width, minWidth, maxWidth), viewport.width);
        let next: ImageCropperSize = { width, height: width / aspectRatio };

        if (next.height < minHeight) {
            next = fromHeight(minHeight);
        }

        if (next.height > maxHeight) {
            next = fromHeight(Math.min(maxHeight, viewport.height));
        }

        if (next.height > viewport.height) {
            next = fromHeight(viewport.height);

            if (next.height < minHeight) {
                next = fromHeight(minHeight);
            }
        }

        return next;
    };

    const ledByHeight = (): ImageCropperSize => {
        const height = Math.min(clamp(size.height, minHeight, maxHeight), viewport.height);
        const width = Math.min(clamp(height * aspectRatio, minWidth, maxWidth), viewport.width);
        let next: ImageCropperSize = { width, height: width / aspectRatio };

        if (next.height < minHeight) {
            next = fromHeight(minHeight);
        }

        if (next.height > maxHeight) {
            next = fromHeight(Math.min(maxHeight, viewport.height));
        }

        if (next.width > viewport.width) {
            next = { width: viewport.width, height: viewport.width / aspectRatio };

            if (next.height > maxHeight) {
                next = fromHeight(Math.min(maxHeight, viewport.height));
            }

            if (next.height < minHeight) {
                next = fromHeight(minHeight);
            }
        }

        return next;
    };

    const byWidth = ledByWidth();
    const byHeight = ledByHeight();

    const missedByWidth =
        Math.abs(byWidth.width - size.width) + Math.abs(byWidth.height - size.height);
    const missedByHeight =
        Math.abs(byHeight.width - size.width) + Math.abs(byHeight.height - size.height);

    return missedByHeight < missedByWidth ? byHeight : byWidth;
};

type Edges = {
    left: number;
    top: number;
    right: number;
    bottom: number;
};

// Moves the sides a handle takes hold of by the distance the pointer travelled, each held to the
// viewport and to the smallest and largest the selection can be. The sides the handle does not
// take hold of stay where they were
const moveEdges = (
    edges: Edges,
    delta: ImageCropperPoint,
    position: ImageCropperHandlePosition,
    viewport: ImageCropperSize,
    minSize: ImageCropperSize,
    maxSize: ImageCropperSize,
): Edges => {
    let { left, top, right, bottom } = edges;

    if (isLeftHandle(position)) {
        left = clamp(left + delta.x, Math.max(0, right - maxSize.width), right - minSize.width);
    }

    if (isRightHandle(position)) {
        right = clamp(
            right + delta.x,
            left + minSize.width,
            Math.min(viewport.width, left + maxSize.width),
        );
    }

    if (isTopHandle(position)) {
        top = clamp(top + delta.y, Math.max(0, bottom - maxSize.height), bottom - minSize.height);
    }

    if (isBottomHandle(position)) {
        bottom = clamp(
            bottom + delta.y,
            top + minSize.height,
            Math.min(viewport.height, top + maxSize.height),
        );
    }

    return { left, top, right, bottom };
};

// A side dragged under a ratio says how wide the selection is, and the height follows from it.
// The selection grows or shrinks about its middle the other way, so it neither creeps up nor
// down as it is dragged, and is pushed back inside should that run it off the viewport
const resizeSideAtRatio = (
    edges: Edges,
    limits: SizeLimits,
    viewport: ImageCropperSize,
    aspectRatio: number,
    position: ImageCropperHandlePosition,
): Edges => {
    const { left, top, right, bottom } = edges;
    const middle = (top + bottom) / 2;
    const width = right - left;
    const size = clampToAspectRatio(
        { width, height: width / aspectRatio },
        limits,
        viewport,
        aspectRatio,
    );

    let nextTop = middle - size.height / 2;
    let nextBottom = middle + size.height / 2;

    if (nextTop < 0) {
        nextTop = 0;
        nextBottom = size.height;
    }

    if (nextBottom > viewport.height) {
        nextBottom = viewport.height;
        nextTop = nextBottom - size.height;
    }

    return {
        left: isRightHandle(position) ? left : right - size.width,
        top: nextTop,
        right: isRightHandle(position) ? left + size.width : right,
        bottom: nextBottom,
    };
};

// The same for the top or bottom edge, where the height leads and the width follows
const resizeEndAtRatio = (
    edges: Edges,
    limits: SizeLimits,
    viewport: ImageCropperSize,
    aspectRatio: number,
    position: ImageCropperHandlePosition,
): Edges => {
    const { left, top, right, bottom } = edges;
    const middle = (left + right) / 2;
    const height = bottom - top;
    const size = clampToAspectRatio(
        { width: height * aspectRatio, height },
        limits,
        viewport,
        aspectRatio,
    );

    let nextLeft = middle - size.width / 2;
    let nextRight = middle + size.width / 2;

    if (nextLeft < 0) {
        nextLeft = 0;
        nextRight = size.width;
    }

    if (nextRight > viewport.width) {
        nextRight = viewport.width;
        nextLeft = nextRight - size.width;
    }

    return {
        left: nextLeft,
        top: isBottomHandle(position) ? top : bottom - size.height,
        right: nextRight,
        bottom: isBottomHandle(position) ? top + size.height : bottom,
    };
};

// A corner dragged under a ratio is stood at the size worked out for it, with the corner across
// from it left where it was
const resizeCornerAtRatio = (
    edges: Edges,
    size: ImageCropperSize,
    position: ImageCropperHandlePosition,
): Edges => {
    const { left, top, right, bottom } = edges;

    if (isRightHandle(position) && isBottomHandle(position)) {
        return { left, top, right: left + size.width, bottom: top + size.height };
    }

    if (isRightHandle(position)) {
        return { left, top: bottom - size.height, right: left + size.width, bottom };
    }

    if (isBottomHandle(position)) {
        return { left: right - size.width, top, right, bottom: top + size.height };
    }

    return { left: right - size.width, top: bottom - size.height, right, bottom };
};

export type ImageCropperResizeOptions = {
    // The selection as it stood when the gesture started, rather than as it stands now, so a
    // pointer dragged back over its own path lands where it began instead of drifting
    cropStart: ImageCropperRect;
    position: ImageCropperHandlePosition;
    // How far the pointer has travelled since the gesture started
    delta: ImageCropperPoint;
    viewport: ImageCropperSize;
    minSize: ImageCropperSize;
    maxSize: ImageCropperSize;
    aspectRatio?: number;
};

// The selection as it stands after one of its handles has been dragged. Asked for with no
// distance at all, from the bottom-right corner, it is how a selection that came from somewhere
// else is brought within what the cropper allows
export const resizeCrop = (options: ImageCropperResizeOptions): ImageCropperRect => {
    const { cropStart, position, delta, viewport, minSize, maxSize, aspectRatio } = options;
    const limits = resolveSizeLimits(minSize, maxSize, viewport, aspectRatio);

    let edges = moveEdges(
        {
            left: cropStart.x,
            top: cropStart.y,
            right: cropStart.x + cropStart.width,
            bottom: cropStart.y + cropStart.height,
        },
        delta,
        position,
        viewport,
        minSize,
        maxSize,
    );

    if (hasAspectRatio(aspectRatio)) {
        if (isCornerHandle(position)) {
            // The width leads unless the height it calls for will not fit, in which case the
            // height leads instead
            let width = edges.right - edges.left;
            let height = width / aspectRatio;

            if (
                height > edges.bottom - edges.top ||
                edges.top + height > viewport.height ||
                edges.left + width > viewport.width
            ) {
                height = edges.bottom - edges.top;
                width = height * aspectRatio;
            }

            const size = clampToAspectRatio({ width, height }, limits, viewport, aspectRatio);

            edges = resizeCornerAtRatio(edges, size, position);
        } else if (isSideHandle(position)) {
            edges = resizeSideAtRatio(edges, limits, viewport, aspectRatio, position);
        } else if (isEndHandle(position)) {
            edges = resizeEndAtRatio(edges, limits, viewport, aspectRatio, position);
        }
    }

    // Whatever the ratio made of it, the selection is held inside the viewport and within its
    // limits at the last
    const left = clamp(edges.left, 0, Math.max(0, viewport.width - limits.minWidth));
    const top = clamp(edges.top, 0, Math.max(0, viewport.height - limits.minHeight));
    const right = clamp(
        edges.right,
        left + limits.minWidth,
        Math.min(viewport.width, left + limits.maxWidth),
    );
    const bottom = clamp(
        edges.bottom,
        top + limits.minHeight,
        Math.min(viewport.height, top + limits.maxHeight),
    );

    return { x: left, y: top, width: right - left, height: bottom - top };
};

export type ImageCropperConstrainOptions = {
    crop: ImageCropperRect;
    viewport: ImageCropperSize;
    minSize: ImageCropperSize;
    maxSize: ImageCropperSize;
    aspectRatio?: number;
};

// A selection given from outside, by the caller rather than a pointer, brought within what the
// cropper allows: sized to its limits and its ratio first, then moved inside the viewport
export const constrainCrop = (options: ImageCropperConstrainOptions): ImageCropperRect => {
    const { crop, viewport, minSize, maxSize, aspectRatio } = options;
    const { width, height } = resizeCrop({
        cropStart: { x: 0, y: 0, width: crop.width, height: crop.height },
        position: "se",
        delta: ORIGIN,
        viewport,
        minSize,
        maxSize,
        aspectRatio,
    });
    const { x, y } = clampPoint(crop, ORIGIN, getMaxPosition({ width, height }, viewport));

    return { x, y, width, height };
};

// The selection carried by the distance the pointer travelled, and held inside the viewport
export const moveCrop = (
    cropStart: ImageCropperRect,
    delta: ImageCropperPoint,
    viewport: ImageCropperSize,
): ImageCropperRect => ({
    x: clamp(cropStart.x + delta.x, 0, viewport.width - cropStart.width),
    y: clamp(cropStart.y + delta.y, 0, viewport.height - cropStart.height),
    width: cropStart.width,
    height: cropStart.height,
});

// The size a selection is drawn at where it was not given one. A free selection takes up most of
// the viewport, and one held to a ratio takes up as much of that as the ratio lets it. A fixed
// selection is never resized by the reader, so it takes the whole of the viewport it can at its
// ratio instead, and a square where it has none
export const getDefaultCropSize = (
    viewport: ImageCropperSize,
    aspectRatio: number | undefined,
    fixedCropArea: boolean,
): ImageCropperSize => {
    const width = viewport.width * DEFAULT_VIEWPORT_FILL;
    const height = viewport.height * DEFAULT_VIEWPORT_FILL;

    if (hasAspectRatio(aspectRatio)) {
        if (fixedCropArea) {
            return viewport.height * aspectRatio > viewport.width
                ? { width: viewport.width, height: viewport.width / aspectRatio }
                : { width: viewport.height * aspectRatio, height: viewport.height };
        }

        return aspectRatio > width / height
            ? { width, height: width / aspectRatio }
            : { width: height * aspectRatio, height };
    }

    if (fixedCropArea) {
        const side = Math.min(viewport.width, viewport.height);

        return { width: side, height: side };
    }

    return { width, height };
};

/* The image */

// The box the image takes up once it has been zoomed and turned, measured square to the
// viewport, which is how far it can be panned before an edge comes into view
const getTurnedSize = (size: ImageCropperSize, zoom: number, rotation: number) => {
    const angle = ((rotation % 360) * Math.PI) / 180;
    const cos = Math.abs(Math.cos(angle));
    const sin = Math.abs(Math.sin(angle));
    const width = size.width * zoom;
    const height = size.height * zoom;

    return {
        width: width * cos + height * sin,
        height: width * sin + height * cos,
    };
};

export type ImageCropperOffsetOptions = {
    zoom: number;
    rotation: number;
    viewport: ImageCropperSize;
    offset: ImageCropperPoint;
    fixedCropArea?: boolean;
    crop?: ImageCropperRect;
};

// How far the image can be panned. An image larger than the viewport can be moved until its edge
// meets the viewport's and no further, so there is never a gap showing beside it. Under a fixed
// selection it is the selection that has to stay covered instead, since the image is moved about
// beneath it rather than the selection about the image
export const clampOffset = (options: ImageCropperOffsetOptions): ImageCropperPoint => {
    const { zoom, rotation, viewport, offset, fixedCropArea, crop } = options;
    const turned = getTurnedSize(viewport, zoom, rotation);

    if (fixedCropArea && crop) {
        const center = { x: viewport.width / 2, y: viewport.height / 2 };

        return clampPoint(
            offset,
            {
                x: crop.x + crop.width - center.x - turned.width / 2,
                y: crop.y + crop.height - center.y - turned.height / 2,
            },
            {
                x: crop.x - center.x + turned.width / 2,
                y: crop.y - center.y + turned.height / 2,
            },
        );
    }

    const spareWidth = Math.max(0, turned.width - viewport.width);
    const spareHeight = Math.max(0, turned.height - viewport.height);

    return clampPoint(
        offset,
        { x: -spareWidth / 2, y: -spareHeight / 2 },
        { x: spareWidth / 2, y: spareHeight / 2 },
    );
};

/* The keyboard */

// How far an arrow key moves things. The selection is measured from the viewport's top-left
// corner whichever way the page reads, so the arrows move it the way they point in either
export const getArrowDelta = (key: string, step: number): ImageCropperPoint => {
    switch (key) {
        case "ArrowLeft":
            return { x: -step, y: 0 };
        case "ArrowRight":
            return { x: step, y: 0 };
        case "ArrowUp":
            return { x: 0, y: -step };
        case "ArrowDown":
            return { x: 0, y: step };
        default:
            return ORIGIN;
    }
};

/* Flipping */

// A flip asked for in part leaves the other way as it was
export const mergeFlip = (
    next: Partial<ImageCropperFlip>,
    current: ImageCropperFlip,
): ImageCropperFlip => ({
    horizontal: typeof next.horizontal === "boolean" ? next.horizontal : current.horizontal,
    vertical: typeof next.vertical === "boolean" ? next.vertical : current.vertical,
});

export const isSameFlip = (one: ImageCropperFlip, other: ImageCropperFlip) =>
    one.horizontal === other.horizontal && one.vertical === other.vertical;
