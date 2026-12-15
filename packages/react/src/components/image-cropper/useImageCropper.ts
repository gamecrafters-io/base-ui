import * as React from "react";
import { useId } from "../../hooks/useId";
import { useIsomorphicLayoutEffect } from "../../hooks/useIsomorphicLayoutEffect";
import {
    addPoints,
    centerInViewport,
    centerOnPoint,
    clampOffset,
    clampPoint,
    constrainCrop,
    EMPTY_RECT,
    EMPTY_SIZE,
    getArrowDelta,
    getCenter,
    getDefaultCropSize,
    getDistance,
    getMaxPosition,
    getMidpoint,
    isAspectRatioEqual,
    isBottomHandle,
    isLeftHandle,
    isRightHandle,
    isSameFlip,
    isSameRect,
    isSameSize,
    isTopHandle,
    isValidRect,
    isVisibleSize,
    mergeFlip,
    moveCrop,
    ORIGIN,
    resizeCrop,
    resolveAspectRatio,
    scaleRect,
    subtractPoints,
} from "./imageCropperCrop";
import {
    drawCroppedImage,
    getCropCorners,
    getCropOutputSize,
    getCropSourceRect,
    getNaturalCropSize,
} from "./imageCropperTransform";
import type { ImageCropperExportOptions } from "./imageCropperTransform";
import type {
    ImageCropperCroppedImageOptions,
    ImageCropperCropData,
    ImageCropperFlip,
    ImageCropperHandlePosition,
    ImageCropperIds,
    ImageCropperPoint,
    ImageCropperRect,
    ImageCropperTranslations,
    ImageCropperViewportRect,
    UseImageCropperProps,
    UseImageCropperReturn,
} from "./ImageCropper.types";

const DEFAULT_FLIP: ImageCropperFlip = { horizontal: false, vertical: false };

const EMPTY_VIEWPORT: ImageCropperViewportRect = {
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
};

// A pinch is read a step at a time, and a step is held to between halving and doubling the zoom,
// so a hand that jumps between two frames does not throw the image across its whole range
const MIN_PINCH_SCALE = 0.5;
const MAX_PINCH_SCALE = 2;

// Fingers that have moved no further apart or together than this are taken to be panning rather
// than zooming, so a pinch held still does not shiver
const MIN_PINCH_DISTANCE = 1;

const ARROW_KEYS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high);

// A turn is kept within the one revolution, so turning left from upright lands at 270 rather than
// stopping at nought. A whole turn is left as it is, so a slider running from 0 to 360 can be
// dragged all the way to its end
const normalizeRotation = (degrees: number) =>
    degrees >= 0 && degrees <= 360 ? degrees : ((degrees % 360) + 360) % 360;

const getDefaultTranslations = (): Required<ImageCropperTranslations> => ({
    rootLabel: "Image cropper",
    rootRoleDescription: "Image cropper",
    previewLoading: "Image cropper preview loading",
    previewDescription: ({ crop, zoom, rotation }) => {
        const zoomText = zoom === null ? "default zoom" : `${zoom.toFixed(2)}x zoom`;
        const rotationText =
            rotation === null ? "0 degrees rotation" : `${Math.round(rotation)} degrees rotation`;

        return (
            `Image cropper preview, ${zoomText}, ${rotationText}. Crop positioned at ${crop.x}px ` +
            `from the left and ${crop.y}px from the top with a size of ${crop.width}px by ` +
            `${crop.height}px.`
        );
    },
    selectionLabel: (shape) => `Crop selection area (${shape})`,
    selectionRoleDescription: "2d slider",
    selectionInstructions:
        "Use arrow keys to move the crop. Hold Alt with arrow keys to resize width or height. " +
        "Press plus or minus to zoom.",
    selectionValueText: ({ shape, x, y, width, height }) =>
        shape === "circle"
            ? `Position X ${x}px, Y ${y}px. Diameter ${width}px.`
            : `Position X ${x}px, Y ${y}px. Size ${width}px by ${height}px.`,
});

// The viewport is measured by how it is laid out rather than by how it is drawn, which is the
// room the selection is positioned in. A cropper opened inside a dialog that scales as it comes in
// is then not measured at the size it happened to be drawn at partway through
const measureViewport = (viewport: HTMLElement): ImageCropperViewportRect => {
    const { top, left } = viewport.getBoundingClientRect();
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;

    return { width, height, top, left, right: left + width, bottom: top + height };
};

// Where the image is laid out inside the viewport before it is transformed, which is the box the
// export reads the picture through. It is read off the page rather than taken to fill the
// viewport, so an image laid out some other way is still cut out where it is shown
const measureImage = (image: HTMLImageElement, viewport: HTMLElement): ImageCropperRect | null => {
    let x = 0;
    let y = 0;
    let current: HTMLElement | null = image;

    while (current && current !== viewport) {
        x += current.offsetLeft;
        y += current.offsetTop;
        current = current.offsetParent instanceof HTMLElement ? current.offsetParent : null;
    }

    if (current !== viewport) {
        return null;
    }

    return { x, y, width: image.offsetWidth, height: image.offsetHeight };
};

const getTouchPoints = (event: TouchEvent): ImageCropperPoint[] =>
    Array.from(event.touches, (touch) => ({ x: touch.clientX, y: touch.clientY }));

// Only the main button takes hold of anything, so a press of the right button opens the context
// menu rather than starting a drag
const isMainPress = (event: React.PointerEvent) =>
    event.pointerType !== "mouse" || event.button === 0;

// What a pointer has taken hold of: the selection, to move it or to resize it by one of its
// handles, or the image, to pan it. Everything is measured from where the gesture started rather
// than from the last step of it, so a pointer dragged back over its own path lands where it began
// instead of drifting
type ImageCropperGesture = {
    kind: "drag" | "pan";
    pointerId: number;
    // The handle the selection is being resized by, or nothing where it is being moved whole
    position: ImageCropperHandlePosition | null;
    pointerStart: ImageCropperPoint;
    cropStart: ImageCropperRect;
    offsetStart: ImageCropperPoint;
    // The shape a free selection is held to while Shift is held down
    lockedRatio: number | null;
};

// Where two fingers stood the last time a pinch was read, which the next step is measured against
type ImageCropperPinch = {
    distance: number;
    midpoint: ImageCropperPoint;
};

// What a change of zoom is asked for with: a level to go to, a turn of the wheel or a press of a
// key one way or the other, or a step of a pinch, which can carry the image along as it zooms
type ImageCropperZoomRequest = {
    zoom?: number;
    delta?: number;
    scale?: number;
    // Where the zoom is centred, in the viewport. Left out, it is the middle of the selection
    point?: ImageCropperPoint;
    panDelta?: ImageCropperPoint;
};

// The handlers the listeners added by hand call through to. They are taken from the latest render,
// so a listener added once still reads the props the cropper has been given since
type ImageCropperListeners = {
    resize: () => void;
    wheel: (event: WheelEvent) => void;
    touchStart: (event: TouchEvent) => void;
    touchMove: (event: TouchEvent) => void;
    touchEnd: (event: TouchEvent) => void;
    pointerMove: (event: PointerEvent) => void;
    pointerUp: (event: PointerEvent) => void;
};

// Everything an image cropper needs and nothing that draws one: the image's zoom, turn, mirroring
// and pan, the selection drawn over it, and the ways of changing each. The cropper is built on
// this, so a caller who wants to zoom or turn the image from controls of their own, or to cut the
// crop out of it, is working from the same state the parts are.
//
//     const cropper = useImageCropper({ aspectRatio: 1 });
//
//     <ImageCropper.RootProvider value={cropper}>...</ImageCropper.RootProvider>
//     <Button onClick={() => cropper.rotateBy(90)}>Rotate</Button>
//     <Button onClick={() => cropper.getCroppedImage().then(upload)}>Save</Button>
//
// The selection is dragged by a pointer or moved with the arrow keys, and resized by its handles
// or with Alt and the arrow keys. Shift holds a free selection to its shape while it is resized,
// and Alt resizes it about its middle. The image is zoomed by the wheel, by a pinch or with plus
// and minus, and panned by dragging it anywhere outside the selection.
//
// Everything is measured in the viewport's pixels from its top-left corner, whichever way the
// page reads, since the image is laid out the same way in either
export const useImageCropper = (props: UseImageCropperProps = {}): UseImageCropperReturn => {
    const {
        initialCrop,
        minWidth = 40,
        minHeight = 40,
        maxWidth = Infinity,
        maxHeight = Infinity,
        aspectRatio,
        cropShape = "rectangle",
        fixedCropArea = false,
        zoom,
        defaultZoom = 1,
        minZoom = 1,
        maxZoom = 5,
        zoomStep = 0.1,
        zoomSensitivity = 2,
        rotation,
        defaultRotation = 0,
        flip,
        defaultFlip = DEFAULT_FLIP,
        nudgeStep = 1,
        nudgeStepShift = 10,
        nudgeStepCtrl = 50,
        id,
        ids,
        translations,
        onZoomChange,
        onRotationChange,
        onFlipChange,
        onCropChange,
    } = props;

    const uuid = useId(id);

    const resolvedIds: Required<ImageCropperIds> = {
        root: ids?.root ?? uuid,
        viewport: ids?.viewport ?? `${uuid}-viewport`,
        image: ids?.image ?? `${uuid}-image`,
        selection: ids?.selection ?? `${uuid}-selection`,
        handle: (position) => ids?.handle?.(position) ?? `${uuid}-handle-${position}`,
    };

    // A translation the caller leaves out, or gives as nothing, falls back to the English one
    const resolvedTranslations = getDefaultTranslations();

    for (const [key, translation] of Object.entries(translations ?? {})) {
        if (translation !== undefined) {
            Object.assign(resolvedTranslations, { [key]: translation });
        }
    }

    // A circle is held to a square whatever ratio it was given
    const resolvedAspectRatio = resolveAspectRatio(cropShape, aspectRatio);
    const minSize = { width: minWidth, height: minHeight };
    const maxSize = { width: maxWidth, height: maxHeight };

    /* What the cropper holds */

    // The viewport and the image are held as they come onto the page and go off it again, rather
    // than looked for once, so a cropper whose parts are drawn after the hook, inside a dialog that
    // opens later say, is still watched and measured
    const [viewportElement, setViewportElement] = React.useState<HTMLElement | null>(null);
    const [imageElement, setImageElement] = React.useState<HTMLImageElement | null>(null);

    const [naturalSize, setNaturalSize] = React.useState(EMPTY_SIZE);
    const [viewportRect, setViewportRect] = React.useState(EMPTY_VIEWPORT);
    const [crop, setCurrentCrop] = React.useState(EMPTY_RECT);
    const [offset, setOffset] = React.useState(ORIGIN);

    // The zoom is held by the cropper even where the caller gives it, since a zoom has to move the
    // image about the point it was made at, which only the cropper knows. A zoom given from
    // outside is zoomed to from wherever the image stands
    const [currentZoom, setCurrentZoom] = React.useState(() => zoom ?? defaultZoom);

    // A cropper the caller is holding the turn or the mirroring of takes it from the prop; one
    // that is not keeps its own
    const isRotationControlled = rotation !== undefined;
    const [selfRotation, setSelfRotation] = React.useState(defaultRotation);
    const currentRotation = isRotationControlled ? rotation : selfRotation;

    const isFlipControlled = flip !== undefined;
    const [selfFlip, setSelfFlip] = React.useState(defaultFlip);
    const currentFlip = isFlipControlled ? flip : selfFlip;

    // What the image started out as, which is what a reset takes it back to
    const initial = React.useRef({
        zoom: zoom ?? defaultZoom,
        rotation: rotation ?? defaultRotation,
        flip: flip ?? defaultFlip,
    });

    // Everything as it stands, kept beside the state so that changes made in the one breath, a
    // pinch that zooms and pans or a wheel turned faster than the page is drawn, build on each
    // other rather than all on the render they were asked for from
    const latest = React.useRef({
        naturalSize,
        viewportRect,
        crop,
        offset,
        zoom: currentZoom,
        rotation: currentRotation,
        flip: currentFlip,
    });

    useIsomorphicLayoutEffect(() => {
        latest.current = {
            naturalSize,
            viewportRect,
            crop,
            offset,
            zoom: currentZoom,
            rotation: currentRotation,
            flip: currentFlip,
        };
    });

    const gesture = React.useRef<ImageCropperGesture | null>(null);
    const [gestureKind, setGestureKind] = React.useState<ImageCropperGesture["kind"] | null>(null);

    const pinch = React.useRef<ImageCropperPinch | null>(null);
    const [pinching, setPinching] = React.useState(false);

    // The press a part inside the viewport has already answered, so the viewport does not answer
    // it again as it bubbles up: a press on the selection moves the selection rather than panning
    // the image beneath it as well
    const claimedPress = React.useRef<Event | null>(null);

    const listeners = React.useRef<ImageCropperListeners | null>(null);

    /* Changing it */

    const commitCrop = (next: ImageCropperRect) => {
        if (isSameRect(next, latest.current.crop)) {
            return;
        }

        latest.current.crop = next;
        setCurrentCrop(next);
        onCropChange?.(next);
    };

    const commitOffset = (next: ImageCropperPoint) => {
        const current = latest.current.offset;

        if (next.x === current.x && next.y === current.y) {
            return;
        }

        latest.current.offset = next;
        setOffset(next);
    };

    const commitZoom = (next: number) => {
        if (next === latest.current.zoom) {
            return;
        }

        latest.current.zoom = next;
        setCurrentZoom(next);
        onZoomChange?.(next);
    };

    // A turn or a mirroring the caller holds stays as the caller gives it until the caller says
    // otherwise, so what the cropper works from never runs ahead of what it draws
    const commitRotation = (next: number) => {
        if (next === latest.current.rotation) {
            return;
        }

        if (!isRotationControlled) {
            latest.current.rotation = next;
            setSelfRotation(next);
        }

        onRotationChange?.(next);
    };

    const commitFlip = (next: ImageCropperFlip) => {
        if (isSameFlip(next, latest.current.flip)) {
            return;
        }

        if (!isFlipControlled) {
            latest.current.flip = next;
            setSelfFlip(next);
        }

        onFlipChange?.(next);
    };

    const commitViewportRect = (next: ImageCropperViewportRect) => {
        const current = latest.current.viewportRect;

        if (
            isSameSize(next, current) &&
            next.top === current.top &&
            next.left === current.left &&
            next.right === current.right &&
            next.bottom === current.bottom
        ) {
            return;
        }

        latest.current.viewportRect = next;
        setViewportRect(next);
    };

    // How far the image can be panned at the zoom given, held so that no gap shows beside it, or
    // under a fixed selection so that the selection stays covered
    const clampOffsetAt = (zoomLevel: number, next: ImageCropperPoint) =>
        clampOffset({
            zoom: zoomLevel,
            rotation: latest.current.rotation,
            viewport: latest.current.viewportRect,
            offset: next,
            fixedCropArea,
            crop: latest.current.crop,
        });

    /* The selection */

    // Draws the selection afresh: where the caller asked for it to start, held within what the
    // cropper allows, or in the middle of the viewport, taking up most of it
    const drawDefaultCrop = () => {
        if (!viewportElement) {
            return;
        }

        const rect = measureViewport(viewportElement);

        if (!isVisibleSize(rect)) {
            return;
        }

        commitViewportRect(rect);

        if (initialCrop) {
            commitCrop(
                constrainCrop({
                    crop: initialCrop,
                    viewport: rect,
                    minSize,
                    maxSize,
                    aspectRatio: resolvedAspectRatio,
                }),
            );
            return;
        }

        const { width, height } = resizeCrop({
            cropStart: {
                x: 0,
                y: 0,
                ...getDefaultCropSize(rect, resolvedAspectRatio, fixedCropArea),
            },
            position: "se",
            delta: ORIGIN,
            viewport: rect,
            minSize,
            maxSize,
            aspectRatio: resolvedAspectRatio,
        });

        commitCrop({ ...centerInViewport({ width, height }, rect), width, height });
    };

    // The viewport is measured again whenever it changes size, and a selection already drawn is
    // scaled along with it, so it takes in the same part of the image it did before. The pan is
    // scaled the same way, since the image is laid out at the viewport's size
    const handleViewportResize = () => {
        if (!viewportElement) {
            return;
        }

        const rect = measureViewport(viewportElement);

        if (!isVisibleSize(rect)) {
            return;
        }

        const previous = latest.current.viewportRect;

        if (isSameSize(previous, rect)) {
            return;
        }

        commitViewportRect(rect);

        const current = latest.current.crop;

        if (!isVisibleSize(current)) {
            drawDefaultCrop();
            return;
        }

        if (!isVisibleSize(previous)) {
            return;
        }

        const scale = { x: rect.width / previous.width, y: rect.height / previous.height };
        const resized = resizeCrop({
            cropStart: scaleRect(current, scale),
            position: "se",
            delta: ORIGIN,
            viewport: rect,
            minSize,
            maxSize,
            aspectRatio: resolvedAspectRatio,
        });

        commitCrop({
            ...clampPoint(resized, ORIGIN, getMaxPosition(resized, rect)),
            width: resized.width,
            height: resized.height,
        });

        const { offset: currentOffset, zoom: zoomLevel } = latest.current;

        commitOffset(
            clampOffsetAt(zoomLevel, {
                x: currentOffset.x * scale.x,
                y: currentOffset.y * scale.y,
            }),
        );
    };

    // A ratio or a shape changed on a selection already drawn reshapes it about its middle, as
    // near to the size it was as the new ratio lets it be
    const fitToAspectRatio = () => {
        const { viewportRect: rect, crop: current } = latest.current;

        if (
            !isVisibleSize(rect) ||
            !isVisibleSize(current) ||
            resolvedAspectRatio === undefined ||
            isAspectRatioEqual(current.width / current.height, resolvedAspectRatio)
        ) {
            return;
        }

        const resized = resizeCrop({
            cropStart: current,
            position: "se",
            delta: ORIGIN,
            viewport: rect,
            minSize,
            maxSize,
            aspectRatio: resolvedAspectRatio,
        });

        if (isSameSize(current, resized)) {
            return;
        }

        commitCrop({
            ...centerOnPoint(resized, getCenter(current), rect),
            width: resized.width,
            height: resized.height,
        });
    };

    useIsomorphicLayoutEffect(() => {
        fitToAspectRatio();
    }, [resolvedAspectRatio]);

    /* The image */

    // The picture's own size is what the export reads it at, and the selection is drawn afresh
    // for each picture that loads
    const takeNaturalSize = (image: HTMLImageElement) => {
        const next = { width: image.naturalWidth, height: image.naturalHeight };

        latest.current.naturalSize = next;
        setNaturalSize(next);
        drawDefaultCrop();
    };

    const handleImageLoad = (event: React.SyntheticEvent<HTMLImageElement>) => {
        const image = event.currentTarget;

        if (image.complete) {
            takeNaturalSize(image);
        }
    };

    // An image that loaded before the cropper was drawn, from the cache or before the page was
    // hydrated, has already fired its load event and will not fire it again, so it is read as it
    // stands instead
    useIsomorphicLayoutEffect(() => {
        if (
            !imageElement?.complete ||
            !isVisibleSize({ width: imageElement.naturalWidth, height: imageElement.naturalHeight })
        ) {
            return;
        }

        if (!isVisibleSize(latest.current.naturalSize)) {
            takeNaturalSize(imageElement);
        }
    }, [imageElement]);

    /* Zooming */

    // Zooms about the point given, so that whatever was under it stays under it. Any pan a pinch
    // carries is added on top, and the image is then held so that it covers what it has to
    const zoomTo = (request: ImageCropperZoomRequest) => {
        const { crop: current, zoom: zoomLevel, offset: currentOffset } = latest.current;
        const rect = latest.current.viewportRect;
        const point = request.point ?? getCenter(current);

        let next: number | null = null;

        if (typeof request.zoom === "number") {
            next = clamp(request.zoom, minZoom, maxZoom);
        } else if (typeof request.scale === "number") {
            const scale = clamp(request.scale, MIN_PINCH_SCALE, MAX_PINCH_SCALE);
            const sensitivity = Math.max(0, zoomSensitivity);

            next = clamp(
                zoomLevel * (sensitivity > 0 ? Math.pow(scale, sensitivity) : scale),
                minZoom,
                maxZoom,
            );
        } else if (typeof request.delta === "number" && request.delta !== 0) {
            // A wheel turned towards the reader, and the minus key, zoom out
            const direction = request.delta < 0 ? 1 : -1;

            next = clamp(zoomLevel + Math.abs(zoomStep) * direction, minZoom, maxZoom);
        }

        if (next === null || Number.isNaN(next)) {
            return;
        }

        if (next === zoomLevel) {
            if (request.panDelta) {
                commitOffset(clampOffsetAt(zoomLevel, addPoints(currentOffset, request.panDelta)));
            }

            return;
        }

        const ratio = next / zoomLevel;
        const center = { x: rect.width / 2, y: rect.height / 2 };
        const zoomed = {
            x: (1 - ratio) * (point.x - center.x) + ratio * currentOffset.x,
            y: (1 - ratio) * (point.y - center.y) + ratio * currentOffset.y,
        };

        commitZoom(next);
        commitOffset(clampOffsetAt(next, addPoints(zoomed, request.panDelta ?? ORIGIN)));
    };

    // A zoom the caller gives is zoomed to as it changes, the way a button would zoom it
    useIsomorphicLayoutEffect(() => {
        if (zoom !== undefined && zoom !== latest.current.zoom) {
            zoomTo({ zoom });
        }
    }, [zoom]);

    // A turned image takes up a different box, so wherever the turn came from, the pan is held
    // again to what the image now has to cover
    useIsomorphicLayoutEffect(() => {
        commitOffset(clampOffsetAt(latest.current.zoom, latest.current.offset));
    }, [currentRotation]);

    const handleWheel = (event: WheelEvent) => {
        if (!viewportElement) {
            return;
        }

        // The page is kept from scrolling while the pointer is over the image, since the wheel is
        // zooming it
        event.preventDefault();

        if (!isVisibleSize(latest.current.viewportRect)) {
            return;
        }

        const { top, left } = viewportElement.getBoundingClientRect();

        zoomTo({
            delta: event.deltaY,
            point: { x: event.clientX - left, y: event.clientY - top },
        });
    };

    /* Pinching */

    const endPinch = () => {
        pinch.current = null;
        setPinching(false);
    };

    const readPinch = (event: TouchEvent): ImageCropperPinch | null => {
        const touches = getTouchPoints(event);

        if (!viewportElement || touches.length < 2) {
            return null;
        }

        const [first, second] = touches;
        const { top, left } = viewportElement.getBoundingClientRect();

        return {
            distance: getDistance(first, second),
            midpoint: getMidpoint(first, second, { x: left, y: top }),
        };
    };

    const handleTouchStart = (event: TouchEvent) => {
        const next = readPinch(event);

        if (!next) {
            return;
        }

        // A second finger coming down turns whatever the first had started into a pinch, and the
        // page is kept from zooming as well
        event.preventDefault();
        endGesture();
        pinch.current = next;
        setPinching(true);
    };

    const handleTouchMove = (event: TouchEvent) => {
        const next = readPinch(event);

        if (!next) {
            return;
        }

        event.preventDefault();

        const last = pinch.current;

        if (last && last.distance > 0 && isVisibleSize(latest.current.viewportRect)) {
            const moved = Math.abs(last.distance - next.distance) > MIN_PINCH_DISTANCE;

            zoomTo({
                scale: moved ? next.distance / last.distance : 1,
                point: next.midpoint,
                panDelta: subtractPoints(next.midpoint, last.midpoint),
            });
        }

        pinch.current = next;
        setPinching(true);
    };

    const handleTouchEnd = (event: TouchEvent) => {
        if (event.touches.length < 2 && pinch.current) {
            endPinch();
        }
    };

    /* Dragging */

    // A finger that comes down while another is already down is part of a pinch, which is read
    // from the touches themselves rather than as a press of its own
    const isPinchTouch = (event: React.PointerEvent) =>
        event.pointerType === "touch" && (!event.isPrimary || pinch.current !== null);

    const startGesture = (
        kind: ImageCropperGesture["kind"],
        event: React.PointerEvent,
        position: ImageCropperHandlePosition | null,
    ) => {
        gesture.current = {
            kind,
            pointerId: event.pointerId,
            position,
            pointerStart: { x: event.clientX, y: event.clientY },
            cropStart: latest.current.crop,
            offsetStart: latest.current.offset,
            lockedRatio: null,
        };
        setGestureKind(kind);
    };

    const endGesture = () => {
        if (gesture.current) {
            gesture.current = null;
            setGestureKind(null);
        }
    };

    const handleHandlePointerDown = (
        event: React.PointerEvent<HTMLElement>,
        position: ImageCropperHandlePosition,
    ) => {
        if (!isMainPress(event) || isPinchTouch(event)) {
            return;
        }

        // A handle is never somewhere to pan the image from, even on a selection that cannot be
        // resized
        claimedPress.current = event.nativeEvent;

        if (fixedCropArea || gesture.current || !isVisibleSize(latest.current.viewportRect)) {
            return;
        }

        startGesture("drag", event, position);
    };

    const handleSelectionPointerDown = (event: React.PointerEvent<HTMLElement>) => {
        // A press that started on a handle is the handle's
        if (claimedPress.current === event.nativeEvent) {
            return;
        }

        // A fixed selection cannot be moved, so a press on it is left to go on to the viewport,
        // which pans the image beneath it instead
        if (fixedCropArea || !isMainPress(event) || isPinchTouch(event)) {
            return;
        }

        claimedPress.current = event.nativeEvent;

        if (gesture.current || !isVisibleSize(latest.current.viewportRect)) {
            return;
        }

        startGesture("drag", event, null);
    };

    const handleViewportPointerDown = (event: React.PointerEvent<HTMLElement>) => {
        if (
            claimedPress.current === event.nativeEvent ||
            gesture.current ||
            !isMainPress(event) ||
            isPinchTouch(event)
        ) {
            return;
        }

        // A press on something drawn elsewhere on the page, through a portal, reaches the
        // viewport through React without ever having been inside it
        if (!(event.target instanceof Node) || !event.currentTarget.contains(event.target)) {
            return;
        }

        // There is nothing to pan before the image has loaded and the viewport been laid out
        if (
            !isVisibleSize(latest.current.naturalSize) ||
            !isVisibleSize(latest.current.viewportRect)
        ) {
            return;
        }

        startGesture("pan", event, null);
    };

    const handlePointerMove = (event: PointerEvent) => {
        const active = gesture.current;

        if (!active || event.pointerId !== active.pointerId) {
            return;
        }

        const rect = latest.current.viewportRect;
        let delta = subtractPoints({ x: event.clientX, y: event.clientY }, active.pointerStart);

        if (active.kind === "pan") {
            commitOffset(clampOffsetAt(latest.current.zoom, addPoints(active.offsetStart, delta)));
            return;
        }

        if (active.position === null) {
            commitCrop(moveCrop(active.cropStart, delta, rect));
            return;
        }

        let heldRatio = resolvedAspectRatio;

        // Shift holds a free selection to the shape it had as Shift went down, for as long as it is
        // held. A selection held to a ratio of its own already keeps its shape
        if (aspectRatio === undefined && cropShape !== "circle") {
            if (!event.shiftKey) {
                active.lockedRatio = null;
            } else if (active.lockedRatio === null) {
                const current = latest.current.crop;

                if (current.width > 0 && current.height > 0) {
                    active.lockedRatio = current.width / current.height;
                }
            }

            heldRatio = active.lockedRatio ?? undefined;
        }

        // Alt resizes the selection about its middle, so the side across from the one being
        // dragged moves out with it, as far the other way
        if (event.altKey) {
            delta = { x: delta.x * 2, y: delta.y * 2 };
        }

        const resized = resizeCrop({
            cropStart: active.cropStart,
            position: active.position,
            delta,
            viewport: rect,
            minSize,
            maxSize,
            aspectRatio: heldRatio,
        });

        commitCrop(
            event.altKey
                ? { ...resized, ...centerOnPoint(resized, getCenter(active.cropStart), rect) }
                : resized,
        );
    };

    const handlePointerUp = (event: PointerEvent) => {
        if (gesture.current && event.pointerId === gesture.current.pointerId) {
            endGesture();
        }
    };

    /* The keyboard */

    const handleSelectionKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
        const { key, shiftKey, ctrlKey, metaKey, altKey } = event;
        const zoomIn = key === "+" || key === "=";
        const zoomOut = key === "-" || key === "_";

        if (!zoomIn && !zoomOut && !ARROW_KEYS.includes(key)) {
            return;
        }

        // Alt and an arrow resize the selection, which a fixed one cannot be, so the keys are left
        // to whatever else on the page answers them
        if (fixedCropArea && altKey && !zoomIn && !zoomOut) {
            return;
        }

        event.preventDefault();

        // Nothing is moved from the keyboard while a pointer has hold of it, or before there is
        // anything laid out to move
        if (gesture.current || !isVisibleSize(latest.current.viewportRect)) {
            return;
        }

        if (zoomIn || zoomOut) {
            zoomTo({ delta: zoomIn ? -1 : 1 });
            return;
        }

        const step = ctrlKey || metaKey ? nudgeStepCtrl : shiftKey ? nudgeStepShift : nudgeStep;
        const delta = getArrowDelta(key, step);
        const rect = latest.current.viewportRect;

        // A fixed selection stands still, so the arrows pan the image beneath it instead
        if (fixedCropArea) {
            commitOffset(
                clampOffsetAt(latest.current.zoom, addPoints(latest.current.offset, delta)),
            );
            return;
        }

        // Up and down move the bottom edge, and left and right the right edge, so the selection
        // grows and shrinks from its top-left corner
        if (altKey) {
            commitCrop(
                resizeCrop({
                    cropStart: latest.current.crop,
                    position: key === "ArrowUp" || key === "ArrowDown" ? "s" : "e",
                    delta,
                    viewport: rect,
                    minSize,
                    maxSize,
                    aspectRatio: resolvedAspectRatio,
                }),
            );
            return;
        }

        commitCrop(moveCrop(latest.current.crop, delta, rect));
    };

    /* Listening */

    useIsomorphicLayoutEffect(() => {
        listeners.current = {
            resize: handleViewportResize,
            wheel: handleWheel,
            touchStart: handleTouchStart,
            touchMove: handleTouchMove,
            touchEnd: handleTouchEnd,
            pointerMove: handlePointerMove,
            pointerUp: handlePointerUp,
        };
    });

    // The viewport is measured as it comes onto the page and watched from then on. Wheel and touch
    // listeners are added by hand rather than through React, which adds both as passive, and a
    // passive listener cannot keep the page from scrolling or zooming instead of the image
    useIsomorphicLayoutEffect(() => {
        if (!viewportElement) {
            return;
        }

        const handleWheelEvent = (event: WheelEvent) => listeners.current?.wheel(event);
        const handleTouchStartEvent = (event: TouchEvent) => listeners.current?.touchStart(event);
        const handleTouchMoveEvent = (event: TouchEvent) => listeners.current?.touchMove(event);
        const handleTouchEndEvent = (event: TouchEvent) => listeners.current?.touchEnd(event);

        viewportElement.addEventListener("wheel", handleWheelEvent, { passive: false });
        viewportElement.addEventListener("touchstart", handleTouchStartEvent, { passive: false });
        viewportElement.addEventListener("touchmove", handleTouchMoveEvent, { passive: false });
        viewportElement.addEventListener("touchend", handleTouchEndEvent);
        viewportElement.addEventListener("touchcancel", handleTouchEndEvent);

        listeners.current?.resize();

        const observer =
            typeof ResizeObserver === "undefined"
                ? null
                : new ResizeObserver(() => listeners.current?.resize());

        observer?.observe(viewportElement);

        return () => {
            viewportElement.removeEventListener("wheel", handleWheelEvent);
            viewportElement.removeEventListener("touchstart", handleTouchStartEvent);
            viewportElement.removeEventListener("touchmove", handleTouchMoveEvent);
            viewportElement.removeEventListener("touchend", handleTouchEndEvent);
            viewportElement.removeEventListener("touchcancel", handleTouchEndEvent);
            observer?.disconnect();
        };
    }, [viewportElement]);

    // A gesture is followed on the document rather than on the part it started from, so a pointer
    // that runs ahead of the selection, or out of the viewport altogether, keeps hold of it
    useIsomorphicLayoutEffect(() => {
        if (gestureKind === null) {
            return;
        }

        const owner = viewportElement?.ownerDocument ?? document;
        const handleMove = (event: PointerEvent) => listeners.current?.pointerMove(event);
        const handleEnd = (event: PointerEvent) => listeners.current?.pointerUp(event);

        owner.addEventListener("pointermove", handleMove);
        owner.addEventListener("pointerup", handleEnd);
        owner.addEventListener("pointercancel", handleEnd);

        return () => {
            owner.removeEventListener("pointermove", handleMove);
            owner.removeEventListener("pointerup", handleEnd);
            owner.removeEventListener("pointercancel", handleEnd);
        };
    }, [gestureKind, viewportElement]);

    /* Reading the crop back */

    // What the crop is read off the picture with. An image that has not been laid out yet is
    // taken to fill the viewport, which is where it will be drawn
    const getExportOptions = (): ImageCropperExportOptions => {
        const { viewportRect: rect, naturalSize: natural } = latest.current;
        const measured =
            imageElement && viewportElement ? measureImage(imageElement, viewportElement) : null;
        const fallback = {
            x: 0,
            y: 0,
            width: rect.width || natural.width || 1,
            height: rect.height || natural.height || 1,
        };

        return {
            crop: latest.current.crop,
            zoom: latest.current.zoom,
            offset: latest.current.offset,
            rotation: latest.current.rotation,
            flip: latest.current.flip,
            imageRect: measured && isVisibleSize(measured) ? measured : fallback,
            naturalSize: natural,
        };
    };

    const getCropData = (): ImageCropperCropData => {
        const options = getExportOptions();
        const source = getCropSourceRect(options);

        return {
            x: Math.round(source.x),
            y: Math.round(source.y),
            width: Math.round(source.width),
            height: Math.round(source.height),
            corners: getCropCorners(options),
            outputSize: getNaturalCropSize(options),
            rotate: options.rotation,
            flipX: options.flip.horizontal,
            flipY: options.flip.vertical,
        };
    };

    const getCroppedImage = async (options: ImageCropperCroppedImageOptions = {}) => {
        const { type = "image/png", quality = 1, maxSize: outputLimit, output = "blob" } = options;

        if (!imageElement || !isVisibleSize(latest.current.naturalSize)) {
            return null;
        }

        const exportOptions = getExportOptions();
        const canvas = drawCroppedImage(
            imageElement,
            exportOptions,
            getCropOutputSize(exportOptions, outputLimit),
        );

        if (!canvas) {
            return null;
        }

        // A canvas holding a picture from another origin cannot be read back, and says so by
        // throwing, which comes back as nothing rather than as an error to be caught
        try {
            if (output === "dataUrl") {
                const dataUrl = canvas.toDataURL(type, quality);

                // A canvas the browser could not encode comes back as the scheme and nothing more
                return dataUrl === "data:," ? null : dataUrl;
            }

            return await new Promise<Blob | null>((resolve) => {
                canvas.toBlob(resolve, type, quality);
            });
        } catch {
            return null;
        }
    };

    /* What the caller can do from outside */

    const setRotation = (degrees: number) => {
        if (Number.isFinite(degrees)) {
            commitRotation(normalizeRotation(degrees));
        }
    };

    const resize = (position: ImageCropperHandlePosition, delta: number) => {
        const rect = latest.current.viewportRect;

        if (fixedCropArea || !isVisibleSize(rect)) {
            return;
        }

        const horizontal = isLeftHandle(position) ? -delta : isRightHandle(position) ? delta : 0;
        const vertical = isTopHandle(position) ? -delta : isBottomHandle(position) ? delta : 0;

        commitCrop(
            resizeCrop({
                cropStart: latest.current.crop,
                position,
                delta: { x: horizontal, y: vertical },
                viewport: rect,
                minSize,
                maxSize,
                aspectRatio: resolvedAspectRatio,
            }),
        );
    };

    const setCropRect = (next: ImageCropperRect) => {
        const rect = latest.current.viewportRect;

        if (fixedCropArea || !isValidRect(next) || !isVisibleSize(rect)) {
            return;
        }

        commitCrop(
            constrainCrop({
                crop: next,
                viewport: rect,
                minSize,
                maxSize,
                aspectRatio: resolvedAspectRatio,
            }),
        );
    };

    const reset = () => {
        endGesture();
        commitZoom(initial.current.zoom);
        commitRotation(initial.current.rotation);
        commitFlip(initial.current.flip);
        commitOffset(ORIGIN);
        drawDefaultCrop();
    };

    return {
        zoom: currentZoom,
        rotation: currentRotation,
        flip: currentFlip,
        crop,
        offset,
        naturalSize,
        viewportRect,
        dragging: gestureKind === "drag",
        panning: gestureKind === "pan",
        pinching,
        ready: isVisibleSize(naturalSize),
        measured: isVisibleSize(viewportRect) && isVisibleSize(crop),
        cropShape,
        fixedCropArea,
        ids: resolvedIds,
        translations: resolvedTranslations,
        setZoom: (next) => zoomTo({ zoom: next }),
        zoomBy: (delta) => zoomTo({ zoom: latest.current.zoom + delta }),
        setRotation,
        rotateBy: (degrees) => setRotation(latest.current.rotation + degrees),
        setFlip: (next) => commitFlip(mergeFlip(next, latest.current.flip)),
        flipHorizontally: (value) => {
            const current = latest.current.flip;

            commitFlip({ ...current, horizontal: value ?? !current.horizontal });
        },
        flipVertically: (value) => {
            const current = latest.current.flip;

            commitFlip({ ...current, vertical: value ?? !current.vertical });
        },
        resize,
        setCrop: setCropRect,
        reset,
        getCroppedImage,
        getCropData,
        viewportRef: setViewportElement,
        imageRef: setImageElement,
        handleViewportPointerDown,
        handleImageLoad,
        handleSelectionPointerDown,
        handleSelectionKeyDown,
        handleHandlePointerDown,
    };
};
