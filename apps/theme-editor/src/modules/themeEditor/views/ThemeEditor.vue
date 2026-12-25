<template>
  <div class="flex flex-row w-full h-full min-h-0 min-w-0 px-spacing-xl pb-spacing-xl">
    <div
      class="flex flex-row w-500px flex-shrink-0 h-full rounded-8px overflow-hidden min-h-0 bg-bg border-solid border border-border-light">
      <div class="flex flex-col h-full bg-bg-secondary">
        <el-scrollbar>
          <ThemeBtn
            v-for="(data, index) in themeList"
            :key="'primary' + (data.name ? data.name : index)"
            :theme-data="data"
            :theme-index="index" />
        </el-scrollbar>
        <div class="flex flex-row items-center justify-between p-spacing-sm">
          <el-button
            text
            :disabled="themeList.length >= 6"
            class="w-component-size-large px-0 mr-spacing-xxxs"
            @click="addTheme">
            <i class="inline-block text-size-extra-large i-mdi-plus" />
          </el-button>
          <el-button text class="w-component-size-large px-0 ml-spacing-xxxs" @click="resetThemes">
            <i class="inline-block text-size-extra-large i-mdi-refresh" />
          </el-button>
        </div>
      </div>
      <div class="flex flex-col flex-1 h-full">
        <div
          class="flex flex-row h-74px flex-shrink-0 mx-spacing items-center justify-between relative">
          <div class="text-size-large font-semibold flex-1 min-w-0 truncate color-text-primary">
            {{ currentThemeData.name }}
          </div>
          <el-dropdown @command="handleDropdownCmd">
            <div
              class="w-component-size h-component-size flex group items-center justify-center hover:bg-bg-secondary cursor-pointer rounded-base">
              <i
                class="i-mdi-dots-vertical text-size-extra-large color-text-regular group-hover:color-primary" />
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="delete" :disabled="currentThemeIndex <= 1">
                  删除主题
                </el-dropdown-item>
                <el-dropdown-item command="reset">重置主题</el-dropdown-item>
                <el-dropdown-item command="export">导出json</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
        <el-scrollbar :key="currentThemeIndex">
          <div :key="currentThemeIndex" class="mx-spacing mb-spacing flex flex-col gap-spacing-sm">
            <ThemeModeScope
              v-for="section in modeSections"
              :key="section.mode"
              :mode="section.mode"
              class="rounded-base border border-border-light overflow-hidden"
              :data-editor-mode="section.mode">
              <div
                class="flex flex-row items-center justify-between p-spacing-xs bg-bg-secondary border-b border-border-light">
                <div class="text-size-medium font-bold color-text-primary">
                  {{ section.editorTitle }}
                </div>
                <div class="text-size-extra-small color-text-secondary">
                  {{ section.editorDescription }}
                </div>
              </div>
              <el-collapse
                v-model="activeColorNames[section.mode]"
                accordion
                class="theme-editor-collapse border-none px-spacing-xs">
                <el-collapse-item
                  v-for="(item, index) in colorEditorCategories"
                  :key="`${section.mode}-${item.category}`"
                  :name="(index + 1).toString()">
                  <template #title>
                    <div class="text-size-medium font-bold color-text-primary">
                      {{ item.title }}
                    </div>
                  </template>
                  <EditorSection :editor-category="item" />
                </el-collapse-item>
              </el-collapse>
            </ThemeModeScope>
            <section class="rounded-base border border-border-light overflow-hidden">
              <div
                class="flex flex-row items-center justify-between p-spacing-xs bg-bg-secondary border-b border-border-light">
                <div class="text-size-medium font-bold color-text-primary">颜色无关字段</div>
              </div>
              <el-collapse
                v-model="activeGlobalName"
                accordion
                class="theme-editor-collapse border-none px-spacing-xs">
                <el-collapse-item
                  v-for="(item, index) in nonColorEditorCategories"
                  :key="item.category"
                  :name="(index + 1).toString()">
                  <template #title>
                    <div class="text-size-medium font-bold color-text-primary">
                      {{ item.title }}
                    </div>
                  </template>
                  <EditorSection :editor-category="item" />
                </el-collapse-item>
              </el-collapse>
            </section>
          </div>
        </el-scrollbar>
      </div>
    </div>
    <ThemeModeScope
      :mode="previewMode"
      :data-preview-mode="previewMode"
      class="flex-1 min-w-0 ml-spacing h-full overflow-hidden rounded-8px min-h-0 border border-solid border-border-light">
      <div
        class="flex flex-row h-74px flex-shrink-0 px-spacing items-center justify-between relative border-b border-border-light">
        <div class="text-size-large font-semibold flex-1 min-w-0 truncate color-text-primary">
          预览
        </div>
        <el-radio-group v-model="previewMode" class="preview-mode-toggle">
          <el-radio-button :value="DayNightModeEnum.light">Light</el-radio-button>
          <el-radio-button :value="DayNightModeEnum.dark">Dark</el-radio-button>
        </el-radio-group>
      </div>
      <el-scrollbar>
        <MainColorPreview />
        <TextColorPreview />
        <BgColorPreview />
        <BorderColorPreview />
        <FillColorPreview />
        <ExtraColorPreview />
        <BorderRadiusPreview />
        <SpacePreview />
        <FontSizePreview />
        <ComponentSizePreview />
        <MessPreview />
      </el-scrollbar>
    </ThemeModeScope>
  </div>
  <AddThemeDialog ref="addThemeDialogRef" />
  <ExportJsonDialog ref="exportJsonDialogRef" />
</template>

<script lang="ts" setup>
  import { computed, reactive, ref } from 'vue';
  import { storeToRefs } from 'pinia';
  import { useThemeStore } from '@/store/theme';
  import { ElMessageBox } from 'element-plus';
  import { DayNightModeEnum } from '@itshixun/qst-ui-system';
  import ThemeBtn from './components/ThemeBtn.vue';
  import ThemeModeScope from './components/ThemeModeScope.vue';
  import EditorSection from './components/editor/EditorSection.vue';
  import MainColorPreview from './components/perviewer/MainColorPreview.vue';
  import TextColorPreview from './components/perviewer/TextColorPreview.vue';
  import BgColorPreview from './components/perviewer/BgColorPreview.vue';
  import BorderColorPreview from './components/perviewer/BorderColorPreview.vue';
  import FillColorPreview from './components/perviewer/FillColorPreview.vue';
  import ExtraColorPreview from './components/perviewer/ExtraColorPreview.vue';
  import BorderRadiusPreview from './components/perviewer/BorderRadiusPreview.vue';
  import SpacePreview from './components/perviewer/SpacePreview.vue';
  import FontSizePreview from './components/perviewer/FontSizePreview.vue';
  import ComponentSizePreview from './components/perviewer/ComponentSizePreview.vue';
  import MessPreview from './components/perviewer/MessPreview.vue';
  import AddThemeDialog from './components/AddThemeDialog.vue';
  import ExportJsonDialog from './components/ExportJsonDialog.vue';
  import { getEditorCategoryGroups } from '@/utils/theme/themeManager';

  const themeStore = useThemeStore();
  const { themeList, currentThemeData, currentThemeName } = storeToRefs(themeStore);
  const currentThemeIndex = computed(() =>
    themeList.value.findIndex((theme) => theme.name === currentThemeName.value),
  );
  const { colorCategories: colorEditorCategories, nonColorCategories: nonColorEditorCategories } =
    getEditorCategoryGroups();

  const modeSections = [
    {
      mode: DayNightModeEnum.light,
      editorTitle: 'Light 模式颜色',
      editorDescription: '仅影响 Light 模式',
    },
    {
      mode: DayNightModeEnum.dark,
      editorTitle: 'Dark 模式颜色',
      editorDescription: '仅影响 Dark 模式',
    },
  ];

  const addThemeDialogRef = ref<HTMLElement & { open: () => void }>();
  const exportJsonDialogRef = ref<HTMLElement & { open: () => void }>();
  const activeColorNames = reactive<Record<DayNightModeEnum, string>>({
    [DayNightModeEnum.light]: '1',
    [DayNightModeEnum.dark]: '1',
  });
  const activeGlobalName = ref('1');
  const previewMode = ref<DayNightModeEnum>(DayNightModeEnum.light);

  const addTheme = () => {
    addThemeDialogRef.value?.open();
  };

  const resetThemes = () => {
    ElMessageBox.confirm('即将重置为初始默认主题，确定要重置吗？', '重置主题', {
      confirmButtonText: '确定',
      cancelButtonClass: '取消',
      icon: '',
    })
      .then(() => {
        themeStore.resetThemeList();
      })
      .catch(() => null);
  };

  const handleDropdownCmd = (cmd: string) => {
    if (cmd === 'delete') {
      themeStore.deleteThemeByIndex(currentThemeIndex.value);
    } else if (cmd === 'export') {
      exportJsonDialogRef.value?.open();
    } else if (cmd === 'reset') {
      themeStore.resetTheme(currentThemeIndex.value);
    }
  };
</script>

<style lang="scss" scoped>
  .theme-editor-collapse {
    :deep(.el-collapse-item:last-child) {
      margin-bottom: 0;

      > .el-collapse-item__header,
      > .el-collapse-item__wrap {
        border-bottom: none;
      }
    }
  }
</style>
