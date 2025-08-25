import { DimensionValue } from "react-native";

export interface ShortcutProps {
    m?: number | "auto";
    ml?: number | "auto";
    mr?: number | "auto";
    mt?: number | "auto";
    mb?: number | "auto";
    mx?: number | "auto";
    my?: number | "auto";

    p?: number;
    pl?: number;
    pr?: number;
    pt?: number;
    pb?: number;
    px?: number;
    py?: number;

    w?: DimensionValue;
    h?: DimensionValue;
}

export const defaultShortcuts = (props: ShortcutProps) => ({
    padding: props.p,
    paddingLeft: props.pl,
    paddingRight: props.pr,
    paddingTop: props.pt,
    paddingBottom: props.pb,
    paddingVertical: props.py,
    paddingHorizontal: props.px,

    margin: props.m,
    marginLeft: props.ml,
    marginTop: props.mt,
    marginBottom: props.mb,
    marginVertical: props.my,
    marginHorizintal: props.mx,

    width: props.w,
    height: props.h,
})
