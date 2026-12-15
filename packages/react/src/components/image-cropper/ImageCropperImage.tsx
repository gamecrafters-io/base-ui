import * as React from "react";
import { useMergedRefs } from "../../hooks/useMergedRefs";
import { classNames } from "../../lib/classnames";
import { fixedForwardRef } from "../../utilities/polymorphic";
import { getStateAttributes, ImageCropperContext } from "./ImageCropperContext";
import type { ImageCropperImageProps } from "./ImageCropper.types";

const classes = {
    root: "image-cropper-image",
};

// The picture being cropped, laid out across the width of the viewport and drawn through the
// transform the crop is cut out with, so what is seen is what comes out.
//
// It is hidden from a screen reader, since the root already says how the image is zoomed and
// turned and where the selection stands on it, and the picture itself is whatever it was called
// wherever it was chosen. The picture's own size is read as it loads, which is what the crop is cut
// out at, so a picture from another origin has to be loaded with `crossOrigin` set for the crop to
// be read back out of it
function ImageCropperImage(
    props: ImageCropperImageProps,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ref: React.ForwardedRef<any>,
) {
    const { className, onLoad, ...rest } = props;
    const imageCropper = React.useContext(ImageCropperContext);

    const mergedRef = useMergedRefs(ref, imageCropper?.imageRef);

    if (!imageCropper) {
        return null;
    }

    const handleLoad = (event: React.SyntheticEvent<HTMLImageElement>) => {
        onLoad?.(event);
        imageCropper.handleImageLoad(event);
    };

    return (
        <img
            ref={mergedRef}
            id={imageCropper.ids.image}
            alt=""
            aria-hidden="true"
            // A picture dragged out of the cropper would be carried off the page rather than
            // panned
            draggable={false}
            className={classNames(classes.root, className)}
            onLoad={handleLoad}
            data-component="ImageCropper.Image"
            data-flip-horizontal={imageCropper.flip.horizontal || undefined}
            data-flip-vertical={imageCropper.flip.vertical || undefined}
            {...getStateAttributes(imageCropper)}
            {...rest}
        />
    );
}

ImageCropperImage.displayName = "ImageCropper.Image";

export default fixedForwardRef(ImageCropperImage);
