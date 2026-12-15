import ImageCropperBase from "./ImageCropper";
import ImageCropperConsumer from "./ImageCropperConsumer";
import ImageCropperGrid from "./ImageCropperGrid";
import ImageCropperHandle from "./ImageCropperHandle";
import ImageCropperImage from "./ImageCropperImage";
import ImageCropperRootProvider from "./ImageCropperRootProvider";
import ImageCropperSelection from "./ImageCropperSelection";
import ImageCropperViewport from "./ImageCropperViewport";

export const ImageCropper = Object.assign(ImageCropperBase, {
    // Named as the root in its own right as well as by the compound itself, so either reads the
    // same and a cropper written out in full is written the way it is read
    Root: ImageCropperBase,
    RootProvider: ImageCropperRootProvider,
    Context: ImageCropperConsumer,
    Viewport: ImageCropperViewport,
    Image: ImageCropperImage,
    Selection: ImageCropperSelection,
    Handle: ImageCropperHandle,
    Grid: ImageCropperGrid,
});

export {
    ImageCropperRootProvider,
    ImageCropperConsumer,
    ImageCropperViewport,
    ImageCropperImage,
    ImageCropperSelection,
    ImageCropperHandle,
    ImageCropperGrid,
};
export { ImageCropperContext, useImageCropperContext } from "./ImageCropperContext";
export { IMAGE_CROPPER_HANDLES } from "./imageCropperCrop";
export { useImageCropper } from "./useImageCropper";
export * from "./ImageCropper.types";
