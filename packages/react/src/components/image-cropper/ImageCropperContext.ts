import { createContext, useContext } from "react";
import type { ImageCropperContextValue, UseImageCropperReturn } from "./ImageCropper.types";

// Undefined outside a cropper, so a part standing on its own draws nothing rather than drawing a
// cropper that is not there
export const ImageCropperContext = createContext<ImageCropperContextValue | undefined>(undefined);

// What the cropper around a part is holding, for a control of the caller's own standing among the
// parts: a readout of the zoom beside the image, say. A control standing on its own has no cropper
// to read, and reaches for useImageCropper
export const useImageCropperContext = () => useContext(ImageCropperContext);

// What every part says about the cropper it stands in, so a stylesheet can draw any of them from
// it. A state that does not apply is left off rather than answered "false", so a selector can ask
// whether it is there
export const getStateAttributes = ({
    cropShape,
    fixedCropArea,
    dragging,
    panning,
    pinching,
    ready,
    measured,
}: Pick<
    UseImageCropperReturn,
    "cropShape" | "fixedCropArea" | "dragging" | "panning" | "pinching" | "ready" | "measured"
>) => ({
    "data-shape": cropShape,
    "data-fixed": fixedCropArea || undefined,
    "data-dragging": dragging || undefined,
    "data-panning": panning || undefined,
    "data-pinching": pinching || undefined,
    "data-ready": ready || undefined,
    "data-measured": measured || undefined,
});
