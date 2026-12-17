<script lang="ts" setup>
const { t } = useI18n();
const localePath = useLocalePath();
usePageSeo({ title: () => t("overtime.form.pageTitle"), index: false });

const draft = useState("overtime-draft");
const back = () => {
  draft.value = null;
  return navigateTo(localePath("overtime"));
};
</script>

<template>
  <overtime-form-page :title="$t('overtime.form.pageTitle')" :subtitle="$t('overtime.form.pageSubtitle')">
    <overtime-form @saved="back" @cancel="back" />
  </overtime-form-page>
</template>
