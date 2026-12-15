import * as React from "react";
import { classNames } from "../../lib/classnames";
import { fixedForwardRef } from "../../utilities/polymorphic";
import { getStateAttributes, ImageCropperContext } from "./ImageCropperContext";
import type { ImageCropperGridProps } from "./ImageCropper.types";

const classes = {
    root: "image-cropper-grid",
};

// Two lines laid across the selection or down it, cutting it into thirds to frame the picture by.
// They are only drawn while the selection or the image is being moved, which is when there is
// something to line up against them, and say nothing to a screen reader
function ImageCropperGrid(
    props: ImageCropperGridProps,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ref: React.ForwardedRef<any>,
) {
    const { axis, className, ...rest } = props;
    const imageCropper = React.useContext(ImageCropperContext);

    if (!imageCropper) {
        return null;
    }

    return (
        <div
            ref={ref}
            aria-hidden="true"
            className={classNames(classes.root, className)}
            data-component="ImageCropper.Grid"
            data-axis={axis}
            {...getStateAttributes(imageCropper)}
            {...rest}
        />
    );
}

ImageCropperGrid.displayName = "ImageCropper.Grid";

export default fixedForwardRef(ImageCropperGrid);
