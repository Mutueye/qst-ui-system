import postcss, { type AtRule, type Rule } from 'postcss';
import { describe, expect, it } from 'vite-plus/test';
import { defaultThemeList, generateThemeCss } from '@itshixun/qst-ui-system';

const getThemeLayerRules = (): Rule[] => {
  const { css } = generateThemeCss({
    themeList: defaultThemeList,
    namespace: '--el',
    uiLibs: 'element-plus',
    cssLayer: 'qst-ui-system',
    cssReset: true,
  });
  const root = postcss.parse(css);
  const themeLayer = root.nodes.find(
    (node): node is AtRule =>
      node.type === 'atrule' && node.name === 'layer' && node.params === 'qst-ui-system',
  );
  expect(themeLayer).toBeTruthy();

  const rules: Rule[] = [];
  themeLayer?.walkRules((rule) => rules.push(rule));
  return rules;
};

const matchingDecls = (
  rules: Rule[],
  element: Element,
  selectorMarker: string,
  properties: string[],
) => {
  const declarations: string[] = [];

  rules
    .filter((rule) => rule.selector.includes(selectorMarker))
    .forEach((rule) => {
      if (!element.matches(rule.selector)) return;
      rule.walkDecls((decl) => {
        if (properties.includes(decl.prop)) {
          declarations.push(`${decl.prop}:${decl.value}`);
        }
      });
    });

  return declarations;
};

describe('element-plus layer overrides', () => {
  it('leaves button state colors to element-plus instead of overriding them in the qst layer', () => {
    const rules = getThemeLayerRules();
    const stateProps = ['color', 'background-color', 'border-color'];
    const buttonColorRules = rules
      .filter((rule) => rule.selector.includes('.el-button'))
      .flatMap((rule) => {
        const declarations: string[] = [];
        rule.walkDecls((decl) => {
          if (stateProps.includes(decl.prop)) {
            declarations.push(`${rule.selector} { ${decl.prop}:${decl.value} }`);
          }
        });
        return declarations;
      });
    const buttonStateSelectors = rules
      .filter((rule) => rule.selector.includes('.el-button'))
      .map((rule) => rule.selector)
      .filter((selector) => selector.includes(':focus') || selector.includes(':active'));

    expect(buttonColorRules).toEqual([]);
    expect(buttonStateSelectors).toEqual([]);
  });

  it('keeps link height and circle padding while applying theme sizing to normal buttons', () => {
    document.body.innerHTML = `
      <button class="el-button" data-role="default"></button>
      <button class="el-button el-button--small" data-role="small"></button>
      <button class="el-button el-button--large" data-role="large"></button>
      <button class="el-button is-circle" data-role="circle"></button>
      <button class="el-button el-button--large is-circle" data-role="circle-large"></button>
      <button class="el-button is-link" data-role="link"></button>
      <button class="el-button el-button--small is-link" data-role="link-small"></button>
    `;
    const rules = getThemeLayerRules();
    const getButton = (role: string) => document.querySelector(`[data-role="${role}"]`) as Element;

    expect(matchingDecls(rules, getButton('default'), '.el-button', ['height'])).toContain(
      'height:var(--el-button-size)',
    );
    expect(matchingDecls(rules, getButton('default'), '.el-button', ['padding'])).toContain(
      'padding:0 var(--el-spacing-sm)',
    );
    expect(matchingDecls(rules, getButton('small'), '.el-button', ['padding'])).toContain(
      'padding:0 var(--el-spacing-xs)',
    );
    expect(matchingDecls(rules, getButton('large'), '.el-button', ['padding'])).toContain(
      'padding:0 var(--el-spacing)',
    );
    expect(matchingDecls(rules, getButton('circle'), '.el-button', ['width'])).toContain(
      'width:var(--el-button-size)',
    );
    expect(matchingDecls(rules, getButton('circle-large'), '.el-button', ['width'])).toContain(
      'width:var(--el-button-size)',
    );
    expect(matchingDecls(rules, getButton('circle'), '.el-button', ['padding'])).toEqual([]);
    expect(matchingDecls(rules, getButton('circle-large'), '.el-button', ['padding'])).toEqual([]);
    expect(matchingDecls(rules, getButton('link'), '.el-button', ['height', 'padding'])).toEqual(
      [],
    );
    expect(
      matchingDecls(rules, getButton('link-small'), '.el-button', ['height', 'padding']),
    ).toEqual([]);
  });

  it('preserves top-aligned form label height and line-height while sizing horizontal labels', () => {
    document.body.innerHTML = `
      <form class="el-form el-form--label-top">
        <div class="el-form-item">
          <label class="el-form-item__label" data-role="top"></label>
        </div>
      </form>
      <form class="el-form">
        <div class="el-form-item">
          <label class="el-form-item__label" data-role="horizontal"></label>
        </div>
        <div class="el-form-item el-form-item--small">
          <label class="el-form-item__label" data-role="horizontal-small"></label>
        </div>
        <div class="el-form-item el-form-item--large">
          <label class="el-form-item__label" data-role="horizontal-large"></label>
        </div>
      </form>
    `;
    const rules = getThemeLayerRules();
    const getLabel = (role: string) => document.querySelector(`[data-role="${role}"]`) as Element;
    const labelProps = ['height', 'line-height'];

    expect(matchingDecls(rules, getLabel('top'), '.el-form-item__label', labelProps)).toEqual([]);
    expect(
      matchingDecls(rules, getLabel('horizontal'), '.el-form-item__label', labelProps),
    ).toEqual(
      expect.arrayContaining([
        'height:var(--el-component-size)',
        'line-height:var(--el-component-size)',
      ]),
    );
    expect(
      matchingDecls(rules, getLabel('horizontal-small'), '.el-form-item__label', labelProps),
    ).toEqual(
      expect.arrayContaining([
        'height:var(--el-component-size-small)',
        'line-height:var(--el-component-size-small)',
      ]),
    );
    expect(
      matchingDecls(rules, getLabel('horizontal-large'), '.el-form-item__label', labelProps),
    ).toEqual(
      expect.arrayContaining([
        'height:var(--el-component-size-large)',
        'line-height:var(--el-component-size-large)',
      ]),
    );
  });

  it('keeps radio and checkbox button inner backgrounds opaque without overriding state colors', () => {
    document.body.innerHTML = `
      <div class="el-radio-button">
        <span class="el-radio-button__inner" data-role="radio"></span>
      </div>
      <div class="el-checkbox-button">
        <span class="el-checkbox-button__inner" data-role="checkbox"></span>
      </div>
    `;
    const rules = getThemeLayerRules();
    const getInner = (role: string) => document.querySelector(`[data-role="${role}"]`) as Element;
    const backgroundVars = ['--el-button-bg-color', '--el-button-disabled-bg-color'];
    const expectedVars = [
      '--el-button-bg-color:var(--el-bg-color)',
      '--el-button-disabled-bg-color:var(--el-bg-color)',
    ];

    expect(
      matchingDecls(rules, getInner('radio'), '.el-radio-button__inner', backgroundVars),
    ).toEqual(expect.arrayContaining(expectedVars));
    expect(
      matchingDecls(rules, getInner('checkbox'), '.el-checkbox-button__inner', backgroundVars),
    ).toEqual(expect.arrayContaining(expectedVars));
    expect(
      matchingDecls(rules, getInner('radio'), '.el-radio-button__inner', ['background-color']),
    ).toEqual([]);
    expect(
      matchingDecls(rules, getInner('checkbox'), '.el-checkbox-button__inner', [
        'background-color',
      ]),
    ).toEqual([]);
  });
});
