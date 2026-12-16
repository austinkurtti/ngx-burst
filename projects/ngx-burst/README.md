# ngx-burst

## Get Started

### Install

```bash
npm install @austinkurtti/ngx-burst
```

### Provide

To properly initialize ngx-burst, add the `provideNgxBurst()` function to the providers array in the app's root `ApplicationConfig`. This will accomplish the following:
- Initializes the ThemeService and applies a saved theme from local storage, if it exists. If there is no saved theme, the `light` theme will be applied.
- Adds the necessary FontAwesome icons to the app's `FaIconLibrary`. This ensure some Components will appear as expected.

```ts
// app.config.ts
import { provideNgxBurst } from '@austinkurtti/ngx-burst';

...

bootstrapApplication(AppComponent, {
  ...
  providers: [
    ...
    provideNgxBurst()
  ]
})
```

There is a selection of effects that come out-of-the-box in `ngx-burst`. But if a custom effect is desired, create a new effect handler (extending `NgxbEffectHandler`) and provide it using `provideNgxBurstEffects()`.

```ts
// app.config.ts
import { provideNgxBurstEffects } from '@austinkurtti/ngx-burst/effects';
import { ShootingStarHandler } from '@your-scope/shooting-star.handler';

...

bootstrapApplication(AppComponent, {
  ...
  providers: [
    ...
    provideNgxBurstEffects({
      handlers: [ShootingStarHandler],
      defaultColors: ['#00f5d4', '#fee440', '#f15bb5']
    })
  ]
});
```

### Use

Every Directive and Component is standalone. Add the needed classes into the imports array of the Module or standalone Component using them. Related Directives and Components will come from the same namespace. For example, all Accordion Directives can be imported from the `@austinkurtti/ngx-burst/accordion` namespace.

```ts
import { NgxbButtonDirective } from '@austinkurtti/ngx-burst/button';

...

@Component({
  imports: [
    NgxbButtonDirective
  ]
})
```

### Style

#### Reset

Browsers can have different opinions on how standard HTML elements appear and behave. Use the reset mixin to add some light normalization of this behavior and establish a more consistent baseline.

```scss
@use '@austinkurtti/ngx-burst/styles' as ngxb;

@include ngxb.reset();
```

#### Theme

Directives and Components will be unstyled by default, but ngx-burst does provide built-in themes. There are three ways to include styles:

```scss
// 1. All components (simplest - everything gets styled).
@use '@austinkurtti/ngx-burst/styles' as ngxb;

@include ngxb.theme();
@include ngxb.styles();
```

```scss
// 2. Only specific components (when only some components are consumed and not all styles are needed).
@use '@austinkurtti/ngx-burst/styles' as ngxb;

@include ngxb.theme();
@include ngxb.styles(('button', 'dialog', 'tooltip'));
```

```scss
// 3. Individual subpaths (same idea as above, but if @use per component is preferred).
@use '@austinkurtti/ngx-burst/checkbox/styles';
@use '@austinkurtti/ngx-burst/toggle/styles';
```

The theme mixin accepts an override map, allowing precise customization of individual styles app-wide or per-component. Overrides can be specified for any theme.

```scss
@use '@austinkurtti/ngx-burst/styles' as ngxb;

@include ngxb.theme((
  'light': (
    // Overrides the --ngxb-color-primary variable. All components that reference this variable will also receive the new value.
    'color-primary': '#19e0a1',

    'button': (
      // Overrides only the --ngxb-button-color-primary variable.
      'color-primary': '#e0a119'
    )
  ),
  'dark': (
    ...
  )
));
```

> [!NOTE]
> Any values passed to the override map that don't match existing values will still be declared as CSS vars.
