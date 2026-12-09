# Mobile Liquid Glass UI

The mobile homepage uses the upstream GlassCard and GlassButton. The `vendor/`
sources come from the [official Card](https://liquidglass.onemorethink.dev/r/card.json)
and [Button](https://liquidglass.onemorethink.dev/r/button.json) registries and
retain the upstream MIT license.

Run `npm ci` and `npm run build` in this directory to regenerate the checked-in
JS and CSS under `assets/`. Jekyll serves those files directly. The loader only
imports the React bundle on the homepage at widths of 768px or less.
