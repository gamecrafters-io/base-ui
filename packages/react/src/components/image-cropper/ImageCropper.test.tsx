import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import "@testing-library/jest-dom/vitest";
import { ImageCropper, useImageCropper, useImageCropperContext } from ".";
import { clampOffset, constrainCrop, isValidRect, moveCrop, resizeCrop } from "./imageCropperCrop";
import {
    getCropCorners,
    getCropOutputSize,
    getCropSourceRect,
    getImageTransform,
    getNaturalToViewportMatrix,
    toCssMatrix,
    viewportToNaturalPoint,
} from "./imageCropperTransform";
import type {
    ImageCropperFlip,
    ImageCropperPoint,
    ImageCropperProps,
    ImageCropperRect,
    ImageCropperSize,
    UseImageCropperReturn,
} from "./ImageCropper.types";

const PICTURE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E";

const originalResizeObserver = window.ResizeObserver;
const originalComplete = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "complete");
const originalNaturalWidth = Object.getOwnPropertyDescriptor(
    HTMLImageElement.prototype,
    "naturalWidth",
);
const originalNaturalHeight = Object.getOwnPropertyDescriptor(
    HTMLImageElement.prototype,
    "naturalHeight",
);

// jsdom lays nothing out and loads no pictures, so the viewport has no room to draw a selection in
// and the image no size to cut a crop out at. Both are stood in here, and each test can change
// either before it is read
const layout = {
    viewport: { width: 500, height: 300 },
    natural: { width: 1000, height: 600 },
    complete: true,
};

// What the viewport is watched for changes of size with, so a test can say when it has changed
let resizeObservers: ResizeObserverCallback[] = [];

const resizeViewport = (size: ImageCropperSize) => {
    layout.viewport = size;

    act(() => {
        for (const callback of resizeObservers) {
            callback([], {} as ResizeObserver);
        }
    });
};

// jsdom has no pointer events of its own, so one is made from a plain event and given what a
// pointer would have said: the main button of a mouse unless it is told otherwise
const pointerEvent = (type: string, init: Record<string, unknown> = {}) => {
    const event = new Event(type, { bubbles: true, cancelable: true });

    Object.assign(event, {
        pointerId: 1,
        pointerType: "mouse",
        isPrimary: true,
        button: 0,
        clientX: 0,
        clientY: 0,
        shiftKey: false,
        altKey: false,
        ...init,
    });

    return event;
};

const press = (element: Element, init: Record<string, unknown> = {}) =>
    fireEvent(element, pointerEvent("pointerdown", init));

// A gesture is followed on the document, wherever the pointer runs to
const drag = (init: Record<string, unknown> = {}) =>
    fireEvent(document, pointerEvent("pointermove", init));

const release = (init: Record<string, unknown> = {}) =>
    fireEvent(document, pointerEvent("pointerup", init));

// The touches a pinch is read from, each a finger standing at the point given
const touchEvent = (type: string, points: [number, number][]) => {
    const event = new Event(type, { bubbles: true, cancelable: true });

    Object.assign(event, {
        touches: points.map(([clientX, clientY]) => ({ clientX, clientY })),
    });

    return event;
};

// The cropper as it stands, read back after each render so a test can look at what it holds
let cropper: UseImageCropperReturn;

const capture = (
    <ImageCropper.Context>
        {(imageCropper) => {
            cropper = imageCropper;
            return null;
        }}
    </ImageCropper.Context>
);

const parts = (
    <ImageCropper.Viewport>
        <ImageCropper.Image src={PICTURE} />
        <ImageCropper.Selection />
    </ImageCropper.Viewport>
);

type TestProps = Partial<ImageCropperProps> & Partial<Record<`data-${string}`, string>>;

const cropperOf = (props: TestProps = {}, children: React.ReactNode = parts) => (
    <ImageCropper {...props}>
        {children}
        {capture}
    </ImageCropper>
);

const renderCropper = (props: TestProps = {}, children: React.ReactNode = parts) =>
    render(cropperOf(props, children));

const root = () => document.querySelector('[data-component="ImageCropper"]') as HTMLElement;

const part = (name: string) =>
    document.querySelector(`[data-component="ImageCropper.${name}"]`) as HTMLElement;

const viewport = () => part("Viewport");

const image = () => part("Image") as HTMLImageElement;

const selection = () => part("Selection");

const handle = (position: string) =>
    document.querySelector(
        `[data-component="ImageCropper.Handle"][data-position="${position}"]`,
    ) as HTMLElement;

const handles = () =>
    Array.from(document.querySelectorAll<HTMLElement>('[data-component="ImageCropper.Handle"]'));

const grids = () =>
    Array.from(document.querySelectorAll<HTMLElement>('[data-component="ImageCropper.Grid"]'));

const variable = (name: string) => root().style.getPropertyValue(`--image-cropper-${name}`);

beforeEach(() => {
    layout.viewport = { width: 500, height: 300 };
    layout.natural = { width: 1000, height: 600 };
    layout.complete = true;
    resizeObservers = [];

    window.ResizeObserver = class {
        constructor(callback: ResizeObserverCallback) {
            resizeObservers.push(callback);
        }
        observe() {}
        unobserve() {}
        disconnect() {}
    } as unknown as typeof ResizeObserver;

    Object.defineProperty(HTMLElement.prototype, "clientWidth", {
        configurable: true,
        get(this: HTMLElement) {
            return this.dataset.component === "ImageCropper.Viewport" ? layout.viewport.width : 0;
        },
    });

    Object.defineProperty(HTMLElement.prototype, "clientHeight", {
        configurable: true,
        get(this: HTMLElement) {
            return this.dataset.component === "ImageCropper.Viewport" ? layout.viewport.height : 0;
        },
    });

    Object.defineProperty(HTMLImageElement.prototype, "complete", {
        configurable: true,
        get: () => layout.complete,
    });

    Object.defineProperty(HTMLImageElement.prototype, "naturalWidth", {
        configurable: true,
        get: () => (layout.complete ? layout.natural.width : 0),
    });

    Object.defineProperty(HTMLImageElement.prototype, "naturalHeight", {
        configurable: true,
        get: () => (layout.complete ? layout.natural.height : 0),
    });
});

afterEach(() => {
    window.ResizeObserver = originalResizeObserver;

    Reflect.deleteProperty(HTMLElement.prototype, "clientWidth");
    Reflect.deleteProperty(HTMLElement.prototype, "clientHeight");

    for (const [name, descriptor] of [
        ["complete", originalComplete],
        ["naturalWidth", originalNaturalWidth],
        ["naturalHeight", originalNaturalHeight],
    ] as const) {
        if (descriptor) {
            Object.defineProperty(HTMLImageElement.prototype, name, descriptor);
        }
    }

    vi.restoreAllMocks();
});

describe("ImageCropper", () => {
    it("tags the cropper and its parts with data-component attributes", () => {
        renderCropper();

        expect(root()).toBeInTheDocument();
        expect(viewport()).toBeInTheDocument();
        expect(image()).toBeInTheDocument();
        expect(selection()).toBeInTheDocument();
        expect(handles()).toHaveLength(8);
        expect(grids()).toHaveLength(2);
    });

    it("lets the caller name the root element something else", () => {
        renderCropper({ "data-component": "AvatarCropper" });
        expect(document.querySelector('[data-component="AvatarCropper"]')).toBeInTheDocument();
    });

    it("gives every part a class of its own, keeping any it was given alongside", () => {
        renderCropper(
            { className: "avatar" },
            <ImageCropper.Viewport className="frame">
                <ImageCropper.Image src={PICTURE} className="photo" />
                <ImageCropper.Selection className="crop">
                    <ImageCropper.Handle position="se" className="corner" />
                    <ImageCropper.Grid axis="vertical" className="thirds" />
                </ImageCropper.Selection>
            </ImageCropper.Viewport>,
        );

        expect(root()).toHaveClass("image-cropper", "avatar");
        expect(viewport()).toHaveClass("image-cropper-viewport", "frame");
        expect(image()).toHaveClass("image-cropper-image", "photo");
        expect(selection()).toHaveClass("image-cropper-selection", "crop");
        expect(handle("se")).toHaveClass("image-cropper-handle", "corner");
        expect(grids()[0]).toHaveClass("image-cropper-grid", "thirds");
    });

    it("names its parts from an id of the caller's own", () => {
        renderCropper({ id: "avatar" });

        expect(root()).toHaveAttribute("id", "avatar");
        expect(viewport()).toHaveAttribute("id", "avatar-viewport");
        expect(image()).toHaveAttribute("id", "avatar-image");
        expect(selection()).toHaveAttribute("id", "avatar-selection");
        expect(handle("nw")).toHaveAttribute("id", "avatar-handle-nw");
    });

    it("takes a name for any one part in place of the one worked out for it", () => {
        renderCropper({
            id: "avatar",
            ids: { selection: "crop", handle: (position) => `grip-${position}` },
        });

        expect(selection()).toHaveAttribute("id", "crop");
        expect(handle("se")).toHaveAttribute("id", "grip-se");
        expect(viewport()).toHaveAttribute("id", "avatar-viewport");
    });

    it("draws nothing for a part standing outside a cropper", () => {
        render(
            <>
                <ImageCropper.Viewport />
                <ImageCropper.Image src={PICTURE} />
                <ImageCropper.Selection />
                <ImageCropper.Handle position="n" />
                <ImageCropper.Grid axis="horizontal" />
                <ImageCropper.Context>{() => <span>Zoom</span>}</ImageCropper.Context>
            </>,
        );

        expect(document.querySelector('[data-component^="ImageCropper"]')).toBeNull();
        expect(screen.queryByText("Zoom")).toBeNull();
    });

    it("forwards refs to the elements its parts render", () => {
        const rootRef = React.createRef<HTMLDivElement>();
        const viewportRef = React.createRef<HTMLDivElement>();
        const imageRef = React.createRef<HTMLImageElement>();
        const selectionRef = React.createRef<HTMLDivElement>();
        const handleRef = React.createRef<HTMLDivElement>();
        const gridRef = React.createRef<HTMLDivElement>();

        render(
            <ImageCropper ref={rootRef}>
                <ImageCropper.Viewport ref={viewportRef}>
                    <ImageCropper.Image ref={imageRef} src={PICTURE} />
                    <ImageCropper.Selection ref={selectionRef}>
                        <ImageCropper.Handle ref={handleRef} position="se" />
                        <ImageCropper.Grid ref={gridRef} axis="horizontal" />
                    </ImageCropper.Selection>
                </ImageCropper.Viewport>
            </ImageCropper>,
        );

        expect(rootRef.current).toBe(root());
        expect(viewportRef.current).toBe(viewport());
        expect(imageRef.current).toBe(image());
        expect(selectionRef.current).toBe(selection());
        expect(handleRef.current).toBe(handle("se"));
        expect(gridRef.current).toBe(grids()[0]);
    });

    describe("describing itself", () => {
        it("names itself to a screen reader as a group of its own kind", () => {
            renderCropper();

            expect(root()).toHaveAttribute("role", "group");
            expect(root()).toHaveAttribute("aria-label", "Image cropper");
            expect(root()).toHaveAttribute("aria-roledescription", "Image cropper");
        });

        it("says it is loading, and holds itself busy, until the image has loaded", () => {
            layout.complete = false;
            renderCropper();

            expect(root()).toHaveAttribute("aria-busy", "true");
            expect(root()).toHaveAttribute("aria-description", "Image cropper preview loading");
            expect(root()).not.toHaveAttribute("data-ready");

            layout.complete = true;
            fireEvent.load(image());

            expect(root()).not.toHaveAttribute("aria-busy");
            expect(root()).toHaveAttribute("data-ready");
        });

        it("describes how the image is zoomed and turned, and where the selection stands", () => {
            renderCropper();

            expect(root()).toHaveAttribute(
                "aria-description",
                "Image cropper preview, 1.00x zoom, 0 degrees rotation. Crop positioned at 50px " +
                    "from the left and 30px from the top with a size of 400px by 240px.",
            );
        });

        it("writes its words in whatever language it is given", () => {
            renderCropper({
                translations: {
                    rootLabel: "Recadrage",
                    selectionLabel: (shape) => (shape === "circle" ? "Cercle" : "Rectangle"),
                    selectionValueText: ({ x, y }) => `${x}, ${y}`,
                    selectionInstructions: undefined,
                },
            });

            expect(root()).toHaveAttribute("aria-label", "Recadrage");
            expect(selection()).toHaveAttribute("aria-label", "Rectangle");
            expect(selection()).toHaveAttribute("aria-valuetext", "50, 30");
            expect(selection()).toHaveAttribute(
                "aria-description",
                expect.stringContaining("Use arrow keys to move the crop."),
            );
        });

        it("says nothing of the image, the handles or the grids to a screen reader", () => {
            renderCropper();

            expect(image()).toHaveAttribute("alt", "");
            expect(image()).toHaveAttribute("aria-hidden", "true");
            expect(image()).toHaveAttribute("draggable", "false");

            for (const one of [...handles(), ...grids()]) {
                expect(one).toHaveAttribute("aria-hidden", "true");
            }
        });

        it("still hears about a picture loading where the caller is listening too", () => {
            const onLoad = vi.fn();

            layout.complete = false;
            renderCropper(
                {},
                <ImageCropper.Viewport>
                    <ImageCropper.Image src={PICTURE} onLoad={onLoad} />
                    <ImageCropper.Selection />
                </ImageCropper.Viewport>,
            );

            layout.complete = true;
            fireEvent.load(image());

            expect(onLoad).toHaveBeenCalledTimes(1);
            expect(root()).toHaveAttribute("data-ready");
        });
    });

    describe("drawing the selection", () => {
        it("draws the selection in the middle of the viewport, taking up most of it", () => {
            renderCropper();

            expect(cropper.crop).toEqual({ x: 50, y: 30, width: 400, height: 240 });
            expect(selection()).toHaveAttribute("data-measured");
        });

        it("carries where the selection stands in custom properties", () => {
            renderCropper();

            expect(variable("crop-x")).toBe("50px");
            expect(variable("crop-y")).toBe("30px");
            expect(variable("crop-width")).toBe("400px");
            expect(variable("crop-height")).toBe("240px");
        });

        it("draws a selection held to a ratio as large as the ratio lets it be", () => {
            renderCropper({ aspectRatio: 2 });
            expect(cropper.crop).toEqual({ x: 50, y: 50, width: 400, height: 200 });
        });

        it("draws a circle round, and as a square", () => {
            renderCropper({ cropShape: "circle", aspectRatio: 2 });

            expect(cropper.crop).toEqual({ x: 130, y: 30, width: 240, height: 240 });
            expect(selection()).toHaveAttribute("data-shape", "circle");
            expect(selection()).toHaveAttribute("aria-label", "Crop selection area (circle)");
            expect(selection()).toHaveAttribute(
                "aria-valuetext",
                "Position X 130px, Y 30px. Diameter 240px.",
            );
        });

        it("starts the selection where it is told to, held within what it allows", () => {
            renderCropper({
                aspectRatio: 2,
                initialCrop: { x: 450, y: -20, width: 200, height: 50 },
            });

            expect(cropper.crop).toEqual({ x: 400, y: 0, width: 100, height: 50 });
        });

        it("says when the selection is drawn", () => {
            const onCropChange = vi.fn();

            renderCropper({ onCropChange });
            expect(onCropChange).toHaveBeenLastCalledWith({
                x: 50,
                y: 30,
                width: 400,
                height: 240,
            });
        });

        it("holds the selection back until the viewport has been laid out", () => {
            layout.viewport = { width: 0, height: 0 };
            renderCropper();

            expect(selection()).not.toHaveAttribute("data-measured");

            resizeViewport({ width: 500, height: 300 });

            expect(selection()).toHaveAttribute("data-measured");
            expect(cropper.crop).toEqual({ x: 50, y: 30, width: 400, height: 240 });
        });

        it("scales the selection along with the viewport as it changes size", () => {
            renderCropper();
            resizeViewport({ width: 1000, height: 600 });

            expect(cropper.crop).toEqual({ x: 100, y: 60, width: 800, height: 480 });
        });

        it("reshapes the selection about its middle when it is held to a new ratio", () => {
            const { rerender } = renderCropper();

            rerender(cropperOf({ aspectRatio: 1 }));

            const { x, y, width, height } = cropper.crop;

            expect(width).toBe(height);
            expect(x + width / 2).toBe(250);
            expect(y + height / 2).toBe(150);
        });

        it("reads a picture that had loaded before the cropper was drawn", () => {
            renderCropper();

            expect(cropper.ready).toBe(true);
            expect(cropper.naturalSize).toEqual({ width: 1000, height: 600 });
        });

        it("draws the handles and grids of a selection given no children", () => {
            renderCropper();

            expect(handles().map((one) => one.dataset.position)).toEqual([
                "nw",
                "n",
                "ne",
                "e",
                "se",
                "s",
                "sw",
                "w",
            ]);
            expect(grids().map((one) => one.dataset.axis)).toEqual(["horizontal", "vertical"]);
        });

        it("draws only the parts a selection is given", () => {
            renderCropper(
                {},
                <ImageCropper.Viewport>
                    <ImageCropper.Image src={PICTURE} />
                    <ImageCropper.Selection>
                        <ImageCropper.Handle position="se" />
                    </ImageCropper.Selection>
                </ImageCropper.Viewport>,
            );

            expect(handles()).toHaveLength(1);
            expect(grids()).toHaveLength(0);
        });
    });

    describe("the selection as a slider", () => {
        it("reads as a slider moving both ways, whose value is how far it is from the left", () => {
            renderCropper();

            expect(selection()).toHaveAttribute("role", "slider");
            expect(selection()).toHaveAttribute("tabindex", "0");
            expect(selection()).toHaveAttribute("aria-roledescription", "2d slider");
            expect(selection()).toHaveAttribute("aria-label", "Crop selection area (rectangle)");
            expect(selection()).toHaveAttribute("aria-valuemin", "0");
            expect(selection()).toHaveAttribute("aria-valuemax", "100");
            expect(selection()).toHaveAttribute("aria-valuenow", "50");
            expect(selection()).toHaveAttribute(
                "aria-valuetext",
                "Position X 50px, Y 30px. Size 400px by 240px.",
            );
            expect(selection()).toHaveAttribute(
                "aria-description",
                "Use arrow keys to move the crop. Hold Alt with arrow keys to resize width or " +
                    "height. Press plus or minus to zoom.",
            );
        });
    });

    describe("moving the selection with a pointer", () => {
        it("drags the selection about, held inside the viewport", () => {
            renderCropper();

            press(selection(), { clientX: 100, clientY: 100 });
            drag({ clientX: 130, clientY: 90 });

            expect(cropper.crop).toEqual({ x: 80, y: 20, width: 400, height: 240 });

            drag({ clientX: 400, clientY: 0 });

            expect(cropper.crop).toEqual({ x: 100, y: 0, width: 400, height: 240 });
        });

        it("says that it is being dragged for as long as it is", () => {
            renderCropper();
            press(selection(), { clientX: 100, clientY: 100 });

            expect(root()).toHaveAttribute("data-dragging");
            expect(grids()[0]).toHaveAttribute("data-dragging");
            expect(root()).not.toHaveAttribute("data-panning");

            release();

            expect(root()).not.toHaveAttribute("data-dragging");
        });

        it("resizes the selection by a handle, and only the selection", () => {
            renderCropper({ defaultZoom: 2 });

            press(handle("se"), { clientX: 450, clientY: 270 });
            drag({ clientX: 500, clientY: 300 });

            expect(cropper.crop).toEqual({ x: 50, y: 30, width: 450, height: 270 });
            expect(cropper.offset).toEqual({ x: 0, y: 0 });
            expect(root()).not.toHaveAttribute("data-panning");
        });

        it("holds a free selection to its shape for as long as Shift is held", () => {
            renderCropper();

            press(handle("se"), { clientX: 450, clientY: 270 });
            drag({ clientX: 350, clientY: 270, shiftKey: true });

            expect(cropper.crop.width).toBeLessThan(400);
            expect(cropper.crop.width / cropper.crop.height).toBeCloseTo(400 / 240);

            drag({ clientX: 350, clientY: 270 });

            expect(cropper.crop).toEqual({ x: 50, y: 30, width: 300, height: 240 });
        });

        it("resizes the selection about its middle while Alt is held", () => {
            renderCropper();

            press(handle("e"), { clientX: 450, clientY: 150 });
            drag({ clientX: 470, clientY: 150, altKey: true });

            expect(cropper.crop).toEqual({ x: 30, y: 30, width: 440, height: 240 });
        });

        it("follows only the pointer that took hold of it", () => {
            renderCropper();

            press(selection(), { clientX: 100, clientY: 100 });
            drag({ pointerId: 2, clientX: 140, clientY: 100 });
            release({ pointerId: 2 });

            expect(cropper.crop.x).toBe(50);
            expect(root()).toHaveAttribute("data-dragging");

            release();

            expect(root()).not.toHaveAttribute("data-dragging");
        });

        it("leaves a press of any button but the main one alone", () => {
            renderCropper();
            press(selection(), { button: 2 });

            expect(root()).not.toHaveAttribute("data-dragging");
            expect(root()).not.toHaveAttribute("data-panning");
        });

        it("leaves a press the caller has answered itself to the caller", () => {
            renderCropper(
                {},
                <ImageCropper.Viewport>
                    <ImageCropper.Image src={PICTURE} />
                    <ImageCropper.Selection onPointerDown={(event) => event.preventDefault()} />
                </ImageCropper.Viewport>,
            );

            press(selection());

            expect(root()).not.toHaveAttribute("data-dragging");
            expect(root()).not.toHaveAttribute("data-panning");
        });

        it("answers no press before the viewport has been laid out", () => {
            layout.viewport = { width: 0, height: 0 };
            renderCropper();
            press(selection());

            expect(root()).not.toHaveAttribute("data-dragging");
        });
    });

    describe("panning the image", () => {
        it("pans the image dragged outside the selection, as far as it still covers", () => {
            renderCropper({ defaultZoom: 2 });

            press(viewport(), { clientX: 10, clientY: 10 });

            expect(root()).toHaveAttribute("data-panning");

            drag({ clientX: 110, clientY: 60 });

            expect(cropper.offset).toEqual({ x: 100, y: 50 });
            expect(variable("offset-x")).toBe("100px");
            expect(variable("offset-y")).toBe("50px");

            drag({ clientX: 1000, clientY: -1000 });

            expect(cropper.offset).toEqual({ x: 250, y: -150 });

            release();

            expect(root()).not.toHaveAttribute("data-panning");
        });

        it("leaves an image no larger than the viewport where it stands", () => {
            renderCropper();

            press(viewport(), { clientX: 10, clientY: 10 });
            drag({ clientX: 110, clientY: 60 });

            expect(cropper.offset).toEqual({ x: 0, y: 0 });
        });

        it("has nothing to pan before the image has loaded", () => {
            layout.complete = false;
            renderCropper({ defaultZoom: 2 });
            press(viewport());

            expect(root()).not.toHaveAttribute("data-panning");
        });
    });

    describe("moving the selection from the keyboard", () => {
        it("moves the selection with the arrow keys", () => {
            renderCropper();

            expect(fireEvent.keyDown(selection(), { key: "ArrowRight" })).toBe(false);
            expect(cropper.crop.x).toBe(51);

            fireEvent.keyDown(selection(), { key: "ArrowUp" });
            expect(cropper.crop.y).toBe(29);
        });

        it("moves further with Shift held, and further still with Control or Command", () => {
            renderCropper();

            fireEvent.keyDown(selection(), { key: "ArrowLeft", shiftKey: true });
            expect(cropper.crop.x).toBe(40);

            fireEvent.keyDown(selection(), { key: "ArrowDown", ctrlKey: true });
            expect(cropper.crop.y).toBe(60);

            fireEvent.keyDown(selection(), { key: "ArrowUp", metaKey: true });
            expect(cropper.crop.y).toBe(10);
        });

        it("moves the steps it is told to", () => {
            renderCropper({ nudgeStep: 5, nudgeStepShift: 20 });

            fireEvent.keyDown(selection(), { key: "ArrowRight" });
            expect(cropper.crop.x).toBe(55);

            fireEvent.keyDown(selection(), { key: "ArrowRight", shiftKey: true });
            expect(cropper.crop.x).toBe(75);
        });

        it("resizes the selection from its top-left corner with Alt and the arrow keys", () => {
            renderCropper();

            fireEvent.keyDown(selection(), { key: "ArrowRight", altKey: true });
            fireEvent.keyDown(selection(), { key: "ArrowDown", altKey: true });

            expect(cropper.crop).toEqual({ x: 50, y: 30, width: 401, height: 241 });

            fireEvent.keyDown(selection(), { key: "ArrowLeft", altKey: true });

            expect(cropper.crop.width).toBe(400);
        });

        it("zooms the image with plus and minus", () => {
            const onZoomChange = vi.fn();

            renderCropper({ onZoomChange });

            fireEvent.keyDown(selection(), { key: "+" });
            expect(cropper.zoom).toBe(1.1);
            expect(onZoomChange).toHaveBeenLastCalledWith(1.1);

            fireEvent.keyDown(selection(), { key: "=" });
            expect(cropper.zoom).toBeCloseTo(1.2);

            fireEvent.keyDown(selection(), { key: "-" });
            fireEvent.keyDown(selection(), { key: "_" });
            expect(cropper.zoom).toBeCloseTo(1);
        });

        it("leaves any other key, and a key the caller has answered, alone", () => {
            renderCropper(
                {},
                <ImageCropper.Viewport>
                    <ImageCropper.Image src={PICTURE} />
                    <ImageCropper.Selection
                        onKeyDown={(event) => {
                            if (event.key === "ArrowLeft") {
                                event.preventDefault();
                            }
                        }}
                    />
                </ImageCropper.Viewport>,
            );

            expect(fireEvent.keyDown(selection(), { key: "a" })).toBe(true);

            fireEvent.keyDown(selection(), { key: "ArrowLeft" });

            expect(cropper.crop).toEqual({ x: 50, y: 30, width: 400, height: 240 });
        });

        it("moves nothing from the keyboard while a pointer has hold of the selection", () => {
            renderCropper();

            press(selection(), { clientX: 100, clientY: 100 });
            fireEvent.keyDown(selection(), { key: "ArrowRight" });

            expect(cropper.crop.x).toBe(50);
        });
    });

    describe("zooming", () => {
        it("zooms about the pointer with the wheel, keeping the page from scrolling", () => {
            renderCropper();

            expect(fireEvent.wheel(viewport(), { deltaY: -100, clientX: 100, clientY: 100 })).toBe(
                false,
            );
            expect(cropper.zoom).toBe(1.1);
            // What was under the pointer stays under it, so the image moves towards it
            expect(cropper.offset.x).toBeCloseTo(15);
            expect(cropper.offset.y).toBeCloseTo(5);

            fireEvent.wheel(viewport(), { deltaY: 100, clientX: 100, clientY: 100 });

            expect(cropper.zoom).toBeCloseTo(1);
        });

        it("leaves the zoom alone for a wheel turned sideways", () => {
            renderCropper();
            fireEvent.wheel(viewport(), { deltaX: 100, deltaY: 0 });

            expect(cropper.zoom).toBe(1);
        });

        it("holds the zoom between the least and the most allowed", () => {
            const onZoomChange = vi.fn();

            renderCropper({ maxZoom: 1.2, onZoomChange });

            for (let turn = 0; turn < 4; turn++) {
                fireEvent.wheel(viewport(), { deltaY: -100 });
            }

            expect(cropper.zoom).toBe(1.2);
            expect(onZoomChange).toHaveBeenCalledTimes(2);

            act(() => cropper.setZoom(0.5));

            expect(cropper.zoom).toBe(1);
        });

        it("zooms to a level the caller holds as it changes", () => {
            const { rerender } = renderCropper({ zoom: 1 });

            rerender(cropperOf({ zoom: 2 }));

            expect(cropper.zoom).toBe(2);
            expect(variable("zoom")).toBe("2");
            expect(variable("transform")).toBe("matrix(2, 0, 0, 2, 0, 0)");
        });

        it("zooms by a step from outside", () => {
            renderCropper();

            act(() => cropper.zoomBy(0.5));
            expect(cropper.zoom).toBe(1.5);

            act(() => cropper.zoomBy(-1));
            expect(cropper.zoom).toBe(1);
        });

        it("zooms with a pinch, about the point between the fingers", () => {
            renderCropper();

            fireEvent(
                viewport(),
                touchEvent("touchstart", [
                    [200, 150],
                    [300, 150],
                ]),
            );

            expect(root()).toHaveAttribute("data-pinching");

            fireEvent(
                viewport(),
                touchEvent("touchmove", [
                    [175, 150],
                    [325, 150],
                ]),
            );

            // The fingers moved half as far apart again, read at the sensitivity of two
            expect(cropper.zoom).toBe(2.25);

            fireEvent(viewport(), touchEvent("touchend", [[175, 150]]));

            expect(root()).not.toHaveAttribute("data-pinching");
        });

        it("pans without zooming while two fingers move together", () => {
            renderCropper({ defaultZoom: 2 });

            fireEvent(
                viewport(),
                touchEvent("touchstart", [
                    [200, 150],
                    [300, 150],
                ]),
            );
            fireEvent(
                viewport(),
                touchEvent("touchmove", [
                    [220, 140],
                    [320, 140],
                ]),
            );

            expect(cropper.zoom).toBe(2);
            expect(cropper.offset).toEqual({ x: 20, y: -10 });
        });

        it("turns a drag already underway into a pinch as a second finger comes down", () => {
            renderCropper();

            press(selection(), { pointerType: "touch", clientX: 200, clientY: 150 });

            expect(root()).toHaveAttribute("data-dragging");

            fireEvent(
                viewport(),
                touchEvent("touchstart", [
                    [200, 150],
                    [300, 150],
                ]),
            );

            expect(root()).not.toHaveAttribute("data-dragging");
            expect(root()).toHaveAttribute("data-pinching");
        });
    });

    describe("turning and mirroring", () => {
        it("turns the image, keeping it within the one revolution", () => {
            const onRotationChange = vi.fn();

            renderCropper({ onRotationChange });

            act(() => cropper.rotateBy(90));
            expect(cropper.rotation).toBe(90);
            expect(variable("rotation")).toBe("90deg");
            expect(onRotationChange).toHaveBeenLastCalledWith(90);

            act(() => cropper.rotateBy(-180));
            expect(cropper.rotation).toBe(270);

            act(() => cropper.setRotation(360));
            expect(cropper.rotation).toBe(360);

            act(() => cropper.setRotation(450));
            expect(cropper.rotation).toBe(90);

            act(() => cropper.setRotation(Number.NaN));
            expect(cropper.rotation).toBe(90);
        });

        it("holds the pan to the box a turned image takes up", () => {
            renderCropper({ defaultZoom: 2 });

            press(viewport(), { clientX: 0, clientY: 0 });
            drag({ clientX: 1000, clientY: 1000 });
            release();

            expect(cropper.offset).toEqual({ x: 250, y: 150 });

            act(() => cropper.rotateBy(90));

            expect(cropper.offset.x).toBeCloseTo(50);
            expect(cropper.offset.y).toBeCloseTo(150);
        });

        it("takes a turn the caller holds, and says when it would change", () => {
            const onRotationChange = vi.fn();

            renderCropper({ rotation: 90, onRotationChange });

            act(() => cropper.rotateBy(90));

            expect(onRotationChange).toHaveBeenCalledWith(180);
            expect(cropper.rotation).toBe(90);
            expect(variable("rotation")).toBe("90deg");
        });

        it("mirrors the image either way, saying so on the image", () => {
            const onFlipChange = vi.fn();

            renderCropper({ onFlipChange });

            act(() => cropper.flipHorizontally());

            expect(cropper.flip).toEqual({ horizontal: true, vertical: false });
            expect(image()).toHaveAttribute("data-flip-horizontal");
            expect(onFlipChange).toHaveBeenLastCalledWith({ horizontal: true, vertical: false });

            act(() => cropper.setFlip({ vertical: true }));

            expect(cropper.flip).toEqual({ horizontal: true, vertical: true });
            expect(image()).toHaveAttribute("data-flip-vertical");

            act(() => cropper.flipHorizontally(true));

            expect(onFlipChange).toHaveBeenCalledTimes(2);

            act(() => cropper.flipVertically());

            expect(cropper.flip).toEqual({ horizontal: true, vertical: false });
        });

        it("takes the mirroring the caller holds", () => {
            const flip: ImageCropperFlip = { horizontal: true, vertical: false };
            const onFlipChange = vi.fn();

            renderCropper({ flip, onFlipChange });

            expect(image()).toHaveAttribute("data-flip-horizontal");

            act(() => cropper.flipHorizontally());

            expect(onFlipChange).toHaveBeenCalledWith({ horizontal: false, vertical: false });
            expect(image()).toHaveAttribute("data-flip-horizontal");
        });
    });

    describe("a fixed selection", () => {
        it("stands as large as the viewport allows, with no handles to resize it by", () => {
            renderCropper({ fixedCropArea: true });

            expect(cropper.crop).toEqual({ x: 100, y: 0, width: 300, height: 300 });
            expect(handles()).toHaveLength(0);
            expect(selection()).toHaveAttribute("data-fixed");
        });

        it("pans the image beneath it rather than moving it", () => {
            renderCropper({ fixedCropArea: true });

            press(selection(), { clientX: 200, clientY: 100 });

            expect(root()).toHaveAttribute("data-panning");

            drag({ clientX: 260, clientY: 140 });

            expect(cropper.crop.x).toBe(100);
            expect(cropper.offset).toEqual({ x: 60, y: 0 });
        });

        it("pans the image beneath it with the arrow keys", () => {
            renderCropper({ fixedCropArea: true });

            fireEvent.keyDown(selection(), { key: "ArrowRight", shiftKey: true });

            expect(cropper.offset).toEqual({ x: 10, y: 0 });
            expect(cropper.crop.x).toBe(100);
        });

        it("leaves Alt and the arrow keys to the page, since it cannot be resized", () => {
            renderCropper({ fixedCropArea: true });

            expect(fireEvent.keyDown(selection(), { key: "ArrowRight", altKey: true })).toBe(true);
            expect(cropper.crop.width).toBe(300);
        });

        it("cannot be moved or resized from outside", () => {
            renderCropper({ fixedCropArea: true });

            act(() => cropper.setCrop({ x: 0, y: 0, width: 100, height: 100 }));
            act(() => cropper.resize("e", 20));

            expect(cropper.crop).toEqual({ x: 100, y: 0, width: 300, height: 300 });
        });
    });

    describe("working it from outside", () => {
        it("is drawn from a hook of the caller's own", () => {
            const Controlled = () => {
                const imageCropper = useImageCropper({ aspectRatio: 1, defaultZoom: 1.5 });

                return (
                    <>
                        <ImageCropper.RootProvider value={imageCropper}>
                            {parts}
                        </ImageCropper.RootProvider>
                        <button type="button" onClick={() => imageCropper.zoomBy(0.5)}>
                            Zoom in
                        </button>
                        <output>{imageCropper.zoom}</output>
                    </>
                );
            };

            render(<Controlled />);

            expect(root()).toHaveClass("image-cropper");
            expect(selection()).toHaveAttribute("data-measured");
            expect(screen.getByRole("status")).toHaveTextContent("1.5");

            fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));

            expect(screen.getByRole("status")).toHaveTextContent("2");
            expect(variable("zoom")).toBe("2");
        });

        it("hands the cropper to a part of the caller's own through its context", () => {
            const Readout = () => {
                const imageCropper = useImageCropperContext();

                return <span>{`Zoom ${imageCropper?.zoom.toFixed(1)}`}</span>;
            };

            renderCropper(
                { defaultZoom: 2 },
                <>
                    {parts}
                    <Readout />
                </>,
            );

            expect(screen.getByText("Zoom 2.0")).toBeInTheDocument();
        });

        it("pulls a handle out or in by the pixels given", () => {
            renderCropper();

            act(() => cropper.resize("e", 20));
            expect(cropper.crop).toEqual({ x: 50, y: 30, width: 420, height: 240 });

            act(() => cropper.resize("w", 20));
            expect(cropper.crop).toEqual({ x: 30, y: 30, width: 440, height: 240 });

            act(() => cropper.resize("n", -20));
            expect(cropper.crop).toEqual({ x: 30, y: 50, width: 440, height: 220 });
        });

        it("moves the selection to a rect it is given, held within what it allows", () => {
            renderCropper();

            act(() => cropper.setCrop({ x: 10, y: 10, width: 10, height: 10 }));
            expect(cropper.crop).toEqual({ x: 10, y: 10, width: 40, height: 40 });

            act(() => cropper.setCrop({ x: Number.NaN, y: 0, width: 100, height: 100 }));
            expect(cropper.crop).toEqual({ x: 10, y: 10, width: 40, height: 40 });
        });

        it("takes everything back to how it started", () => {
            renderCropper({ defaultZoom: 1.5 });

            act(() => {
                cropper.setZoom(3);
                cropper.rotateBy(90);
                cropper.flipHorizontally();
                cropper.setCrop({ x: 0, y: 0, width: 100, height: 100 });
            });

            act(() => cropper.reset());

            expect(cropper.zoom).toBe(1.5);
            expect(cropper.rotation).toBe(0);
            expect(cropper.flip).toEqual({ horizontal: false, vertical: false });
            expect(cropper.offset).toEqual({ x: 0, y: 0 });
            expect(cropper.crop).toEqual({ x: 50, y: 30, width: 400, height: 240 });
        });

        it("reads the crop back onto the picture itself", () => {
            renderCropper();

            expect(cropper.getCropData()).toEqual({
                x: 100,
                y: 60,
                width: 800,
                height: 480,
                corners: {
                    topLeft: { x: 100, y: 60 },
                    topRight: { x: 900, y: 60 },
                    bottomRight: { x: 900, y: 540 },
                    bottomLeft: { x: 100, y: 540 },
                },
                outputSize: { width: 800, height: 480 },
                rotate: 0,
                flipX: false,
                flipY: false,
            });
        });

        it("cuts nothing out before the image has loaded", async () => {
            layout.complete = false;
            renderCropper();

            await expect(cropper.getCroppedImage()).resolves.toBeNull();
        });

        it("cuts the crop out of the picture at its own resolution", async () => {
            const canvases: HTMLCanvasElement[] = [];
            const context = { setTransform: vi.fn(), drawImage: vi.fn() };

            vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(function (
                this: HTMLCanvasElement,
            ) {
                canvases.push(this);
                return context as unknown as CanvasRenderingContext2D;
            });
            vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((callback, type) =>
                callback(new Blob(["crop"], { type })),
            );
            vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("data:image/png,");

            renderCropper();

            const blob = await cropper.getCroppedImage({ type: "image/webp" });

            expect(blob).toBeInstanceOf(Blob);
            expect((blob as Blob).type).toBe("image/webp");
            expect([canvases[0].width, canvases[0].height]).toEqual([800, 480]);
            expect(context.drawImage).toHaveBeenCalledWith(image(), 0, 0);

            // The picture is drawn into the canvas through the image's own transform, with the
            // corner of the crop at the canvas's origin
            const [a, b, c, d, e, f] = context.setTransform.mock.calls[0];

            expect([a, d, e, f]).toEqual([1, 1, -100, -60]);
            expect(b).toBeCloseTo(0);
            expect(c).toBeCloseTo(0);

            await expect(cropper.getCroppedImage({ output: "dataUrl" })).resolves.toBe(
                "data:image/png,",
            );

            await cropper.getCroppedImage({ maxSize: { width: 400, height: 400 } });
            expect([canvases[2].width, canvases[2].height]).toEqual([400, 240]);
        });

        it("comes back with nothing where the canvas could not be read", async () => {
            vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
                setTransform: () => {},
                drawImage: () => {},
            } as unknown as CanvasRenderingContext2D);
            vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("data:,");
            vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(() => {
                throw new DOMException("Tainted", "SecurityError");
            });

            renderCropper();

            await expect(cropper.getCroppedImage({ output: "dataUrl" })).resolves.toBeNull();
            await expect(cropper.getCroppedImage()).resolves.toBeNull();
        });
    });

    describe("working out the selection", () => {
        const area = { width: 500, height: 300 };
        const minSize = { width: 40, height: 40 };

        it("keeps a selection that is moved inside the viewport", () => {
            expect(
                moveCrop({ x: 100, y: 50, width: 200, height: 150 }, { x: -200, y: 200 }, area),
            ).toEqual({ x: 0, y: 150, width: 200, height: 150 });
        });

        it("holds a resized selection to its ratio and to the largest it can be", () => {
            const result = resizeCrop({
                cropStart: { x: 100, y: 100, width: 200, height: 100 },
                position: "se",
                delta: { x: 200, y: 200 },
                viewport: { width: 500, height: 400 },
                minSize,
                maxSize: { width: 300, height: 300 },
                aspectRatio: 2,
            });

            expect(result).toEqual({ x: 100, y: 100, width: 300, height: 150 });
        });

        it("holds a selection it is given to its ratio and inside the viewport", () => {
            const result = constrainCrop({
                crop: { x: 450, y: -20, width: 200, height: 50 },
                viewport: area,
                minSize,
                maxSize: { width: Infinity, height: Infinity },
                aspectRatio: 2,
            });

            expect(result).toEqual({ x: 400, y: 0, width: 100, height: 50 });
        });

        it("holds a selection it is given between the smallest and the largest it can be", () => {
            const maxSize = { width: 300, height: 200 };

            expect(
                constrainCrop({
                    crop: { x: 10, y: 10, width: 10, height: 10 },
                    viewport: area,
                    minSize,
                    maxSize,
                }),
            ).toEqual({ x: 10, y: 10, width: 40, height: 40 });

            expect(
                constrainCrop({
                    crop: { x: 10, y: 10, width: 800, height: 800 },
                    viewport: area,
                    minSize,
                    maxSize,
                }),
            ).toEqual({ x: 10, y: 10, width: 300, height: 200 });
        });

        it("turns away a rect that is not a number all the way through", () => {
            expect(isValidRect({ x: 0, y: 0, width: 100, height: 50 })).toBe(true);
            expect(isValidRect({ x: Number.NaN, y: 0, width: 100, height: 50 })).toBe(false);
            expect(isValidRect({ x: 0, y: 0, width: Infinity, height: 50 })).toBe(false);
        });

        it("holds the pan to the box a turned image takes up", () => {
            const result = clampOffset({
                zoom: 1,
                rotation: 90,
                viewport: { width: 600, height: 400 },
                offset: { x: 200, y: 200 },
            });

            expect(result).toEqual({ x: 0, y: 100 });
        });

        it("keeps a fixed selection covered by the image", () => {
            const result = clampOffset({
                zoom: 1.5,
                rotation: 0,
                viewport: { width: 600, height: 400 },
                offset: { x: 999, y: -999 },
                fixedCropArea: true,
                crop: { x: 100, y: 50, width: 200, height: 150 },
            });

            expect(result).toEqual({ x: 250, y: -300 });
        });
    });

    describe("reading the crop off the picture", () => {
        const NO_FLIP: ImageCropperFlip = { horizontal: false, vertical: false };
        const ORIGIN: ImageCropperPoint = { x: 0, y: 0 };

        // The image laid out across the whole of a viewport of the size given
        const sourceRect = (options: {
            crop: ImageCropperRect;
            viewportSize: ImageCropperSize;
            naturalSize: ImageCropperSize;
            zoom?: number;
            offset?: ImageCropperPoint;
            rotation?: number;
            flip?: ImageCropperFlip;
        }) => {
            const { viewportSize, ...rest } = options;

            return getCropSourceRect({
                zoom: 1,
                offset: ORIGIN,
                rotation: 0,
                flip: NO_FLIP,
                imageRect: { x: 0, y: 0, ...viewportSize },
                ...rest,
            });
        };

        it("reads the crop as it stands from a picture laid out at its own size", () => {
            const crop = { x: 100, y: 50, width: 200, height: 150 };

            expect(
                sourceRect({
                    crop,
                    viewportSize: { width: 500, height: 300 },
                    naturalSize: { width: 500, height: 300 },
                }),
            ).toEqual(crop);
        });

        it("scales the crop up onto a picture larger than the viewport", () => {
            expect(
                sourceRect({
                    crop: { x: 100, y: 50, width: 200, height: 150 },
                    viewportSize: { width: 500, height: 300 },
                    naturalSize: { width: 1000, height: 600 },
                }),
            ).toEqual({ x: 200, y: 100, width: 400, height: 300 });
        });

        it("scales each way apart for a picture laid out at other proportions", () => {
            expect(
                sourceRect({
                    crop: { x: 100, y: 50, width: 200, height: 150 },
                    viewportSize: { width: 500, height: 300 },
                    naturalSize: { width: 1000, height: 300 },
                }),
            ).toEqual({ x: 200, y: 50, width: 400, height: 150 });
        });

        it("takes in less of the picture the further it is zoomed", () => {
            expect(
                sourceRect({
                    crop: { x: 150, y: 150, width: 100, height: 100 },
                    zoom: 2,
                    viewportSize: { width: 400, height: 400 },
                    naturalSize: { width: 400, height: 400 },
                }),
            ).toEqual({ x: 175, y: 175, width: 50, height: 50 });
        });

        it("takes in another part of the picture as it is panned", () => {
            const options = {
                crop: { x: 150, y: 150, width: 100, height: 100 },
                viewportSize: { width: 400, height: 400 },
                naturalSize: { width: 400, height: 400 },
            };
            const base = sourceRect(options);
            const panned = sourceRect({ ...options, offset: { x: 50, y: 0 } });

            expect(panned.x).toBe(base.x - 50);
            expect(panned.width).toBe(base.width);
        });

        it("scales the pan up onto the picture along with the crop", () => {
            const options = {
                crop: { x: 100, y: 100, width: 100, height: 100 },
                viewportSize: { width: 500, height: 500 },
                naturalSize: { width: 1000, height: 1000 },
            };

            expect(sourceRect({ ...options, offset: { x: 50, y: 0 } }).x).toBe(
                sourceRect(options).x - 100,
            );
        });

        it("zooms and pans the crop together", () => {
            const result = sourceRect({
                crop: { x: 100, y: 100, width: 200, height: 200 },
                zoom: 2,
                offset: { x: 40, y: 20 },
                viewportSize: { width: 400, height: 400 },
                naturalSize: { width: 800, height: 800 },
            });

            expect(result).toEqual({ x: 260, y: 280, width: 200, height: 200 });
        });

        it("comes back with a number all the way through for nothing measured or zoomed", () => {
            const unmeasured = sourceRect({
                crop: { x: 0, y: 0, width: 100, height: 100 },
                viewportSize: { width: 0, height: 0 },
                naturalSize: { width: 1000, height: 1000 },
            });

            expect(Object.values(unmeasured).every(Number.isFinite)).toBe(true);

            expect(
                sourceRect({
                    crop: { x: 0, y: 0, width: 100, height: 100 },
                    zoom: 0,
                    viewportSize: { width: 100, height: 100 },
                    naturalSize: { width: 100, height: 100 },
                }),
            ).toEqual({ x: 0, y: 0, width: 100, height: 100 });
        });

        it("mirrors the part of the picture taken in along with the image", () => {
            const options = {
                crop: { x: 300, y: 40, width: 260, height: 180 },
                viewportSize: { width: 600, height: 400 },
                naturalSize: { width: 1200, height: 800 },
            };
            const horizontal = sourceRect({
                ...options,
                flip: { horizontal: true, vertical: false },
            });
            const vertical = sourceRect({
                ...options,
                flip: { horizontal: false, vertical: true },
            });

            expect(horizontal.x + horizontal.width).toBeLessThanOrEqual(600 + 1e-6);
            expect(horizontal.x).toBeGreaterThanOrEqual(-1e-6);
            expect(vertical.y + vertical.height / 2).toBeGreaterThan(400);
        });

        it("works a point in the viewport back onto a mirrored picture", () => {
            const natural = viewportToNaturalPoint({
                point: { x: 450, y: 100 },
                zoom: 1,
                offset: ORIGIN,
                rotation: 0,
                flip: { horizontal: true, vertical: false },
                imageRect: { x: 0, y: 0, width: 600, height: 400 },
                naturalSize: { width: 1200, height: 800 },
            });

            expect(natural.x).toBeCloseTo(300, 5);
            expect(natural.y).toBeCloseTo(200, 5);
        });

        it("reads the picture where it is laid out inside the viewport", () => {
            expect(
                viewportToNaturalPoint({
                    point: { x: 350, y: 200 },
                    zoom: 1,
                    offset: ORIGIN,
                    rotation: 0,
                    flip: NO_FLIP,
                    imageRect: { x: 100, y: 50, width: 500, height: 300 },
                    naturalSize: { width: 1000, height: 600 },
                }),
            ).toEqual({ x: 500, y: 300 });
        });

        it("carries the corners of the crop through everything done to the image", () => {
            const options = {
                crop: { x: 220, y: 90, width: 160, height: 120 },
                zoom: 1.5,
                offset: { x: 30, y: -20 },
                rotation: 45,
                flip: { horizontal: true, vertical: false },
                imageRect: { x: 50, y: 25, width: 600, height: 400 },
                naturalSize: { width: 1200, height: 800 },
            };
            const corners = getCropCorners(options);
            const matrix = getNaturalToViewportMatrix(options);
            const map = (point: ImageCropperPoint) => ({
                x: matrix.a * point.x + matrix.c * point.y + matrix.e,
                y: matrix.b * point.x + matrix.d * point.y + matrix.f,
            });

            expect(map(corners.topLeft).x).toBeCloseTo(options.crop.x, 10);
            expect(map(corners.topLeft).y).toBeCloseTo(options.crop.y, 10);
            expect(map(corners.bottomRight).x).toBeCloseTo(options.crop.x + options.crop.width, 10);
            expect(map(corners.bottomRight).y).toBeCloseTo(
                options.crop.y + options.crop.height,
                10,
            );
        });

        it("takes in the box round a crop lying at a slant across a turned picture", () => {
            const options = {
                crop: { x: 250, y: 150, width: 100, height: 100 },
                viewportSize: { width: 600, height: 400 },
                naturalSize: { width: 1200, height: 800 },
            };
            const square = sourceRect(options);
            const turned = sourceRect({ ...options, rotation: 45 });

            expect(turned.width).toBeGreaterThan(square.width);
            expect(turned.height).toBeGreaterThan(square.height);
        });

        it("cuts the crop out at the picture's own size, within the largest allowed", () => {
            expect(
                getCropOutputSize({
                    crop: { x: 300, y: 40, width: 260, height: 180 },
                    zoom: 1,
                    imageRect: { x: 0, y: 0, width: 600, height: 400 },
                    naturalSize: { width: 1200, height: 800 },
                }),
            ).toEqual({ width: 520, height: 360 });

            const options = {
                crop: { x: 0, y: 0, width: 600, height: 400 },
                zoom: 1,
                imageRect: { x: 0, y: 0, width: 600, height: 400 },
                naturalSize: { width: 12000, height: 8000 },
            };

            expect(getCropOutputSize(options)).toEqual({ width: 12000, height: 8000 });
            expect(getCropOutputSize(options, { width: 4096, height: 4096 })).toEqual({
                width: 4096,
                height: 2731,
            });
        });

        it("writes the transform the image is drawn with out as a CSS matrix", () => {
            const transform = getImageTransform({
                zoom: 2,
                offset: { x: 10, y: 20 },
                rotation: 90,
                flip: { horizontal: true, vertical: false },
            });

            expect(toCssMatrix(transform)).toBe(
                "matrix(-1.2246467991473532e-16, -2, -2, 1.2246467991473532e-16, 10, 20)",
            );
        });
    });
});
