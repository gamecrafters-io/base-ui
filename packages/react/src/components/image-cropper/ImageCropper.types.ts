import type * as React from "react";

// A point in the viewport, measured in pixels from its top-left corner. The image is laid out the
// same way whichever way the page reads, so nothing here is turned round for a right-to-left page
export type ImageCropperPoint = {
    x: number;
    y: number;
};

export type ImageCropperSize = {
    width: number;
    height: number;
};

export type ImageCropperRect = ImageCropperPoint & ImageCropperSize;

// The viewport as it was last measured: how large it is, and where it stood on the page
export type ImageCropperViewportRect = ImageCropperSize & {
    top: number;
    left: number;
    right: number;
    bottom: number;
};

// Which edge or corner of the selection a handle takes hold of, named after the compass point it
// stands at
export type ImageCropperHandlePosition = "n" | "ne" | "e" | "se" | "s" | "sw" | "w" | "nw";

// A circle is held to a square, and drawn round, for a picture that is shown round: an avatar,
// say. What is cut out of the image is the square either way
export type ImageCropperShape = "rectangle" | "circle";

// Which way a grid's lines run: two lines across the selection, or two down it
export type ImageCropperGridAxis = "horizontal" | "vertical";

// Which ways the image is mirrored: horizontal turns it left to right, vertical top to bottom
export type ImageCropperFlip = {
    horizontal: boolean;
    vertical: boolean;
};

// Where each corner of the selection falls on the picture itself, in the picture's own pixels
export type ImageCropperCropCorners = {
    topLeft: ImageCropperPoint;
    topRight: ImageCropperPoint;
    bottomRight: ImageCropperPoint;
    bottomLeft: ImageCropperPoint;
};

// The crop read back onto the picture itself, for a caller cutting the picture out somewhere else:
// on a server holding the full-sized original, say
export type ImageCropperCropData = {
    // The box on the picture the crop takes in, in its own pixels. Once the image has been turned,
    // the crop lies at a slant across the picture and this is the box round it, so the corners
    // are what say exactly where it lies
    x: number;
    y: number;
    width: number;
    height: number;
    corners: ImageCropperCropCorners;
    // How large the crop comes out, at the picture's own resolution
    outputSize: ImageCropperSize;
    // How the image was turned and mirrored as the crop was taken
    rotate: number;
    flipX: boolean;
    flipY: boolean;
};

export type ImageCropperCroppedImageOptions = {
    // The format the crop is written out in, "image/png" unless it is given
    type?: string;
    // How much a lossy format such as JPEG keeps, from 0 to 1
    quality?: number;
    // The largest the crop can come out at. One larger is scaled down in proportion to fit, and
    // one smaller is left at its own size. Left out, it comes out at the picture's own resolution
    maxSize?: ImageCropperSize;
    // Whether the crop comes back as a Blob, which it does unless it is asked for as a data URL
    output?: "blob" | "dataUrl";
};

// What the cropper says of itself, for the description a screen reader gives the root
export type ImageCropperPreviewDetails = {
    // The selection in whole pixels
    crop: ImageCropperRect;
    // How far the image is zoomed and turned, or nothing where either has gone wrong
    zoom: number | null;
    rotation: number | null;
};

// What the selection says of where it stands, in whole pixels
export type ImageCropperSelectionDetails = ImageCropperRect & {
    shape: ImageCropperShape;
};

// The words the cropper writes for itself: what it is called and how it is described to a screen
// reader, and what the selection says of itself and how it is moved. Each is in English unless it
// is given here
export type ImageCropperTranslations = {
    rootLabel?: string;
    rootRoleDescription?: string;
    // What the cropper is described as until the image has loaded
    previewLoading?: string;
    previewDescription?: (details: ImageCropperPreviewDetails) => string;
    selectionLabel?: (shape: ImageCropperShape) => string;
    selectionRoleDescription?: string;
    selectionInstructions?: string;
    selectionValueText?: (details: ImageCropperSelectionDetails) => string;
};

// The ids the parts are named by. Each is worked out from the cropper's own id where it is not
// given, so they are only worth giving where something outside the cropper has to point at a part
// by name
export type ImageCropperIds = {
    root?: string;
    viewport?: string;
    image?: string;
    selection?: string;
    handle?: (position: ImageCropperHandlePosition) => string;
};

// What a cropper is told and what it holds. The cropper and the hook behind it are given this the
// same way, so one built by hand from the hook and one built from the parts are set up alike
export type UseImageCropperProps = {
    // Where the selection starts out, in the viewport's pixels. Left out, it is drawn in the middle
    // of the viewport, taking up most of it
    initialCrop?: ImageCropperRect;
    // The smallest and largest the selection can be, in the viewport's pixels
    minWidth?: number;
    minHeight?: number;
    maxWidth?: number;
    maxHeight?: number;
    // Holds the selection to this width over its height: 16 / 9, say. Left out, it can be drawn
    // to any shape
    aspectRatio?: number;
    cropShape?: ImageCropperShape;
    // Holds the selection still and has the image moved about beneath it instead, the way a
    // profile picture is framed
    fixedCropArea?: boolean;
    // How far the image is zoomed, where the caller keeps hold of it. The cropper zooms to it from
    // wherever it stands, about the middle of the selection, as a button would
    zoom?: number;
    defaultZoom?: number;
    // The least and the most the image can be zoomed
    minZoom?: number;
    maxZoom?: number;
    // How far one turn of the wheel, or one press of plus or minus, zooms the image
    zoomStep?: number;
    // How hard a pinch zooms the image, as a power of how far the fingers moved. Nought follows
    // the fingers exactly
    zoomSensitivity?: number;
    // How far the image is turned, in degrees clockwise, where the caller keeps hold of it
    rotation?: number;
    defaultRotation?: number;
    // Which ways the image is mirrored, where the caller keeps hold of it
    flip?: ImageCropperFlip;
    defaultFlip?: ImageCropperFlip;
    // How far an arrow key moves the selection, in pixels, and how far with Shift, or Control or
    // Command, held
    nudgeStep?: number;
    nudgeStepShift?: number;
    nudgeStepCtrl?: number;
    // Names the cropper, and with it the parts, which are named from it. One is made where the
    // caller does not give one
    id?: string;
    ids?: ImageCropperIds;
    translations?: ImageCropperTranslations;
    onZoomChange?: (zoom: number) => void;
    onRotationChange?: (rotation: number) => void;
    onFlipChange?: (flip: ImageCropperFlip) => void;
    // Called with the selection whenever it moves or changes size, throughout a drag
    onCropChange?: (crop: ImageCropperRect) => void;
};

export type UseImageCropperReturn = {
    zoom: number;
    rotation: number;
    flip: ImageCropperFlip;
    // The selection, in the viewport's pixels
    crop: ImageCropperRect;
    // How far the image has been panned from the middle of the viewport
    offset: ImageCropperPoint;
    // How large the picture itself is, which is nothing until it has loaded
    naturalSize: ImageCropperSize;
    viewportRect: ImageCropperViewportRect;
    // Whether the selection is being dragged or resized by a pointer
    dragging: boolean;
    // Whether the image is being panned by a pointer
    panning: boolean;
    // Whether the image is being zoomed by two fingers
    pinching: boolean;
    // Whether the image has loaded, which is when there is something to crop
    ready: boolean;
    // Whether the viewport has been laid out and the selection worked out against it, which is
    // when the selection can be drawn
    measured: boolean;
    cropShape: ImageCropperShape;
    fixedCropArea: boolean;
    // The ids every part is named by, settled once here
    ids: Required<ImageCropperIds>;
    translations: Required<ImageCropperTranslations>;
    // Zooms to the level given, held within the least and the most allowed, about the middle of
    // the selection
    setZoom: (zoom: number) => void;
    // Zooms by the amount given: 0.1 in, or -0.1 out, say
    zoomBy: (delta: number) => void;
    setRotation: (rotation: number) => void;
    // Turns the image by the number of degrees given, clockwise where it is above nought
    rotateBy: (degrees: number) => void;
    // Mirrors the image either way, or both. A way left out is left as it is
    setFlip: (flip: Partial<ImageCropperFlip>) => void;
    // Mirrors the image the way given, or the other way back where no value is given
    flipHorizontally: (value?: boolean) => void;
    flipVertically: (value?: boolean) => void;
    // Pulls the handle given outwards by that many pixels, or inwards where it is below nought
    resize: (position: ImageCropperHandlePosition, delta: number) => void;
    // Moves and sizes the selection to the rect given, held within what the cropper allows the
    // way `initialCrop` is. A fixed selection is not moved, and nothing is done before the
    // viewport has been laid out
    setCrop: (crop: ImageCropperRect) => void;
    // Takes the image back to how it started: zoom, turn, mirroring and pan, and the selection
    // drawn afresh
    reset: () => void;
    // Cuts the crop out of the picture, turned, mirrored and zoomed the way it is shown. Nothing
    // comes back before the image has loaded, or for a picture from another origin that was not
    // loaded with `crossOrigin`
    getCroppedImage: (options?: ImageCropperCroppedImageOptions) => Promise<Blob | string | null>;
    getCropData: () => ImageCropperCropData;
    // What the parts are drawn from and answer with. A control of the caller's own has no call to
    // reach for any of these
    viewportRef: (element: HTMLElement | null) => void;
    imageRef: (element: HTMLImageElement | null) => void;
    handleViewportPointerDown: (event: React.PointerEvent<HTMLElement>) => void;
    handleImageLoad: (event: React.SyntheticEvent<HTMLImageElement>) => void;
    handleSelectionPointerDown: (event: React.PointerEvent<HTMLElement>) => void;
    handleSelectionKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
    handleHandlePointerDown: (
        event: React.PointerEvent<HTMLElement>,
        position: ImageCropperHandlePosition,
    ) => void;
};

export type ImageCropperProps = Omit<
    React.ComponentPropsWithoutRef<"div">,
    keyof UseImageCropperProps
> &
    UseImageCropperProps & {
        className?: string;
    };

// The same cropper, handed the state a hook of the caller's own is holding rather than working it
// out from props of its own
export type ImageCropperRootProviderProps = React.ComponentPropsWithoutRef<"div"> & {
    value: UseImageCropperReturn;
    className?: string;
};

export type ImageCropperViewportProps = React.ComponentPropsWithoutRef<"div"> & {
    className?: string;
};

// The image is described by the root rather than by itself, so it takes no text of its own
export type ImageCropperImageProps = Omit<React.ComponentPropsWithoutRef<"img">, "alt"> & {
    className?: string;
};

// A selection given no children draws the handles it is resized by and the grids laid over it
export type ImageCropperSelectionProps = React.ComponentPropsWithoutRef<"div"> & {
    className?: string;
};

export type ImageCropperHandleProps = React.ComponentPropsWithoutRef<"div"> & {
    // Which edge or corner it takes hold of
    position: ImageCropperHandlePosition;
    className?: string;
};

export type ImageCropperGridProps = React.ComponentPropsWithoutRef<"div"> & {
    axis: ImageCropperGridAxis;
    className?: string;
};

// The cropper as it stands, handed to the caller to draw from: a readout of the zoom beside the
// image, say
export type ImageCropperConsumerProps = {
    children: (imageCropper: UseImageCropperReturn) => React.ReactNode;
};

// What the parts read off the cropper around them
export type ImageCropperContextValue = UseImageCropperReturn;
