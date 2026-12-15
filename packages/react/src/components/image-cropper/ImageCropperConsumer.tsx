import * as React from "react";
import { ImageCropperContext } from "./ImageCropperContext";
import type { ImageCropperConsumerProps } from "./ImageCropper.types";

// The cropper as it stands, handed to the caller to draw from: a readout of the zoom, or buttons
// that zoom and turn the image, standing inside a cropper the caller has not built from the hook.
// It is named a consumer rather than a context, since the context is the object it reads
function ImageCropperConsumer({ children }: ImageCropperConsumerProps) {
    const imageCropper = React.useContext(ImageCropperContext);

    return imageCropper ? <>{children(imageCropper)}</> : null;
}

ImageCropperConsumer.displayName = "ImageCropper.Context";

export default ImageCropperConsumer;
