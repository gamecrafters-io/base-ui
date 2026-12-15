import type {
    ImageCropperCropCorners,
    ImageCropperFlip,
    ImageCropperPoint,
    ImageCropperRect,
    ImageCropperSize,
} from "./ImageCropper.types";

// A 2D affine transform, written the way a CSS matrix() and a canvas's setTransform() both take
// one: a point (x, y) lands at (a·x + c·y + e, b·x + d·y + f)
export type ImageCropperMatrix = {
    a: number;
    b: number;
    c: number;
    d: number;
    e: number;
    f: number;
};

// Everything the image is drawn with: how far it is zoomed, panned, turned and flipped
export type ImageCropperTransformOptions = {
    zoom: number;
    offset: ImageCropperPoint;
    rotation: number;
    flip: ImageCropperFlip;
};

// What a crop is read off the image with: the transform the image is drawn with, the box it is
// laid out in inside the viewport before that transform, and how large the picture itself is
export type ImageCropperExportOptions = ImageCropperTransformOptions & {
    crop: ImageCropperRect;
    imageRect: ImageCropperRect;
    naturalSize: ImageCropperSize;
};

// The transform the image is drawn with, about its own middle: zoomed, flipped, turned and then
// panned. The same matrix is what the export is read through, so what was seen in the viewport and
// what comes out of it cannot drift apart
export const getImageTransform = (options: ImageCropperTransformOptions): ImageCropperMatrix => {
    const { zoom, offset, rotation, flip } = options;
    const angle = ((rotation % 360) * Math.PI) / 180;
    // A zoom of nought would leave nothing to draw and nothing to work back from
    const scale = zoom > 0 ? zoom : 1;
    const scaleX = scale * (flip.horizontal ? -1 : 1);
    const scaleY = scale * (flip.vertical ? -1 : 1);

    return {
        a: Math.cos(angle) * scaleX,
        b: Math.sin(angle) * scaleX,
        c: -Math.sin(angle) * scaleY,
        d: Math.cos(angle) * scaleY,
        e: offset.x,
        f: offset.y,
    };
};

export const toCssMatrix = ({ a, b, c, d, e, f }: ImageCropperMatrix) =>
    `matrix(${a}, ${b}, ${c}, ${d}, ${e}, ${f})`;

// Where a pixel of the picture itself lands in the viewport: scaled down to the box the image is
// laid out in, then carried through the image's own transform about the middle of that box
export const getNaturalToViewportMatrix = (
    options: Omit<ImageCropperExportOptions, "crop">,
): ImageCropperMatrix => {
    const { imageRect, naturalSize } = options;
    const transform = getImageTransform(options);
    // A box or a picture that has not been measured yet is read as the size of the other, so
    // nothing is divided by nought
    const imageWidth = imageRect.width > 0 ? imageRect.width : naturalSize.width || 1;
    const imageHeight = imageRect.height > 0 ? imageRect.height : naturalSize.height || 1;
    const naturalWidth = naturalSize.width || imageWidth;
    const naturalHeight = naturalSize.height || imageHeight;
    const scaleX = imageWidth / naturalWidth;
    const scaleY = imageHeight / naturalHeight;
    const a = transform.a * scaleX;
    const b = transform.b * scaleX;
    const c = transform.c * scaleY;
    const d = transform.d * scaleY;
    const centerX = imageRect.x + imageWidth / 2;
    const centerY = imageRect.y + imageHeight / 2;
    const naturalCenterX = naturalWidth / 2;
    const naturalCenterY = naturalHeight / 2;

    return {
        a,
        b,
        c,
        d,
        e: centerX + transform.e - a * naturalCenterX - c * naturalCenterY,
        f: centerY + transform.f - b * naturalCenterX - d * naturalCenterY,
    };
};

const transformPoint = (matrix: ImageCropperMatrix, point: ImageCropperPoint) => ({
    x: matrix.a * point.x + matrix.c * point.y + matrix.e,
    y: matrix.b * point.x + matrix.d * point.y + matrix.f,
});

const invertMatrix = (matrix: ImageCropperMatrix): ImageCropperMatrix => {
    const determinant = matrix.a * matrix.d - matrix.b * matrix.c;

    return {
        a: matrix.d / determinant,
        b: -matrix.b / determinant,
        c: -matrix.c / determinant,
        d: matrix.a / determinant,
        e: (matrix.c * matrix.f - matrix.d * matrix.e) / determinant,
        f: (matrix.b * matrix.e - matrix.a * matrix.f) / determinant,
    };
};

// The pixel of the picture itself that lies under a point in the viewport
export const viewportToNaturalPoint = (
    options: Omit<ImageCropperExportOptions, "crop"> & { point: ImageCropperPoint },
) => transformPoint(invertMatrix(getNaturalToViewportMatrix(options)), options.point);

// Where each corner of the selection falls on the picture itself. A turned image puts the
// selection at a slant across the picture, so the four corners are the only exact account of it
export const getCropCorners = (options: ImageCropperExportOptions): ImageCropperCropCorners => {
    const { crop } = options;
    const map = (point: ImageCropperPoint) => viewportToNaturalPoint({ ...options, point });

    return {
        topLeft: map({ x: crop.x, y: crop.y }),
        topRight: map({ x: crop.x + crop.width, y: crop.y }),
        bottomRight: map({ x: crop.x + crop.width, y: crop.y + crop.height }),
        bottomLeft: map({ x: crop.x, y: crop.y + crop.height }),
    };
};

// The smallest box on the picture itself that holds all four corners of the selection. It is the
// selection exactly while the image is square to the viewport, and a box round it once it is not
export const getCropSourceRect = (options: ImageCropperExportOptions): ImageCropperRect => {
    const corners = Object.values(getCropCorners(options));
    const xs = corners.map((corner) => corner.x);
    const ys = corners.map((corner) => corner.y);
    const x = Math.min(...xs);
    const y = Math.min(...ys);

    return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
};

// How large the crop is in the picture's own pixels, which is how large it comes out unless it is
// asked to be smaller. Zooming in shows fewer of the picture's pixels in the selection, so it
// comes out at fewer of them rather than at the size it takes up on the screen
export const getNaturalCropSize = (
    options: Pick<ImageCropperExportOptions, "crop" | "zoom" | "imageRect" | "naturalSize">,
): ImageCropperSize => {
    const { crop, zoom, imageRect, naturalSize } = options;
    const scale = zoom > 0 ? zoom : 1;
    const imageWidth = imageRect.width > 0 ? imageRect.width : naturalSize.width || 1;
    const imageHeight = imageRect.height > 0 ? imageRect.height : naturalSize.height || 1;
    const scaleX = (naturalSize.width || imageWidth) / imageWidth / scale;
    const scaleY = (naturalSize.height || imageHeight) / imageHeight / scale;

    return {
        width: Math.max(1, Math.round(crop.width * scaleX)),
        height: Math.max(1, Math.round(crop.height * scaleY)),
    };
};

// The size the crop comes out at: its own, or scaled down in proportion until it fits inside the
// largest size asked for. It is never scaled up, since that would only blur it
export const getCropOutputSize = (
    options: Pick<ImageCropperExportOptions, "crop" | "zoom" | "imageRect" | "naturalSize">,
    maxSize?: ImageCropperSize,
): ImageCropperSize => {
    const size = getNaturalCropSize(options);

    if (!maxSize) {
        return size;
    }

    const scale = Math.min(
        1,
        Math.max(1, maxSize.width) / size.width,
        Math.max(1, maxSize.height) / size.height,
    );

    return {
        width: Math.max(1, Math.round(size.width * scale)),
        height: Math.max(1, Math.round(size.height * scale)),
    };
};

// Draws the selection onto a canvas of its own, at the size asked for. The canvas is set up with
// the image's own transform, moved so the selection's top-left corner is its origin, and the whole
// picture is drawn through it, so whatever falls outside the selection falls off the canvas.
// Nothing comes back where there is nothing to draw: an image that has not loaded, a canvas the
// browser will not make that large, or a picture from another origin the canvas cannot read
export const drawCroppedImage = (
    image: HTMLImageElement,
    options: ImageCropperExportOptions,
    outputSize: ImageCropperSize,
): HTMLCanvasElement | null => {
    if (!image.complete) {
        return null;
    }

    try {
        const canvas = image.ownerDocument.createElement("canvas");

        canvas.width = outputSize.width;
        canvas.height = outputSize.height;

        if (canvas.width !== outputSize.width || canvas.height !== outputSize.height) {
            return null;
        }

        const context = canvas.getContext("2d");

        if (!context) {
            return null;
        }

        const { crop } = options;
        const matrix = getNaturalToViewportMatrix(options);
        const scaleX = outputSize.width / crop.width;
        const scaleY = outputSize.height / crop.height;

        context.setTransform(
            matrix.a * scaleX,
            matrix.b * scaleY,
            matrix.c * scaleX,
            matrix.d * scaleY,
            (matrix.e - crop.x) * scaleX,
            (matrix.f - crop.y) * scaleY,
        );
        context.drawImage(image, 0, 0);

        return canvas;
    } catch {
        return null;
    }
};
