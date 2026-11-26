module.exports={content:['./src/**/*.{html,ts}'],darkMode:['class','[data-theme="dark"]'],theme:{extend:{colors:Object.fromEntries(['bg','surface','surface-2','border','text','text-muted','accent','accent-soft','success','warning','danger'].map(k=>[k,`var(--${k})`]))}},plugins:[]};
// Phase B maps shared tokens without redefining the original palette.
const config = module.exports;
config.theme.extend.colors = {...config.theme.extend.colors, 'ui-info':'var(--ui-info)', 'ui-pending':'var(--ui-pending)', 'ui-success':'var(--ui-success)', 'ui-warning':'var(--ui-warning)', 'ui-danger':'var(--ui-danger)', 'ui-neutral':'var(--ui-neutral)'};
config.theme.extend.spacing = Object.fromEntries([1,2,3,4,5,6,8,10].map(n=>[n,`var(--space-${n})`]));
config.theme.extend.borderRadius = {control:'var(--radius-control)',card:'var(--ui-radius-card)',pill:'var(--ui-radius-pill)'};
config.theme.extend.boxShadow = {ui:'var(--ui-shadow)'};
