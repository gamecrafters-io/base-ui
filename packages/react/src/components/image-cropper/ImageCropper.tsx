import * as React from "react";
import { fixedForwardRef } from "../../utilities/polymorphic";
import ImageCropperRootProvider from "./ImageCropperRootProvider";
import { useImageCropper } from "./useImageCropper";
import type { ImageCropperProps } from "./ImageCropper.types";

// A picture with a selection drawn over it, for cutting part of it out: a profile picture framed
// from a photograph, a cover cut to the shape a page needs it in.
//
//     <ImageCropper aspectRatio={1}>
//         <ImageCropper.Viewport>
//             <ImageCropper.Image src={photo} />
//             <ImageCropper.Selection />
//         </ImageCropper.Viewport>
//     </ImageCropper>
//
// The selection is dragged about the image and resized by its handles, and the image is zoomed
// with the wheel or a pinch and panned by dragging it outside the selection. Everything a pointer
// does can be done from the keyboard with the selection focused: the arrow keys move it, Alt and
// the arrows resize it, and plus and minus zoom the image. A selection given no children draws its
// handles and the grids laid over it, so the parts are only worth writing out for a selection that
// has to be drawn some other way.
//
// The crop is cut out of the picture by the hook behind the cropper, so a cropper whose crop is to
// be saved is built from useImageCropper and drawn through ImageCropper.RootProvider
function ImageCropper(
    props: ImageCropperProps,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ref: React.ForwardedRef<any>,
) {
    const {
        initialCrop,
        minWidth,
        minHeight,
        maxWidth,
        maxHeight,
        aspectRatio,
        cropShape,
        fixedCropArea,
        zoom,
        defaultZoom,
        minZoom,
        maxZoom,
        zoomStep,
        zoomSensitivity,
        rotation,
        defaultRotation,
        flip,
        defaultFlip,
        nudgeStep,
        nudgeStepShift,
        nudgeStepCtrl,
        id,
        ids,
        translations,
        onZoomChange,
        onRotationChange,
        onFlipChange,
        onCropChange,
        ...rest
    } = props;

    const api = useImageCropper({
        initialCrop,
        minWidth,
        minHeight,
        maxWidth,
        maxHeight,
        aspectRatio,
        cropShape,
        fixedCropArea,
        zoom,
        defaultZoom,
        minZoom,
        maxZoom,
        zoomStep,
        zoomSensitivity,
        rotation,
        defaultRotation,
        flip,
        defaultFlip,
        nudgeStep,
        nudgeStepShift,
        nudgeStepCtrl,
        id,
        ids,
        translations,
        onZoomChange,
        onRotationChange,
        onFlipChange,
        onCropChange,
    });

    return <ImageCropperRootProvider ref={ref} value={api} {...rest} />;
}

ImageCropper.displayName = "ImageCropper";

export default fixedForwardRef(ImageCropper);
