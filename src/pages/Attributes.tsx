import {
  computed,
  effect,
  resource,
  signal,
  Text,
  View,
} from "nsh";

import { ApiError } from "../api/client";
import {
  createAttribute,
  createAttributeOption,
  deleteAttribute,
  deleteAttributeOption,
  listAttributes,
  updateAttribute,
  updateAttributeOption,
} from "../api/attributes";
import { listCategories } from "../api/categories";
import type {
  AttributeOption,
  CategoryAttribute,
} from "../api/types";
import {
  AttributeDialog,
  type AttributeDialogMode,
  type AttributeDialogSubmit,
} from "../components/attributes/AttributeDialog";
import {
  AttributeOptionDialog,
  type AttributeOptionDialogMode,
  type AttributeOptionDialogSubmit,
} from "../components/attributes/AttributeOptionDialog";
import { AttributePanel } from "../components/attributes/AttributePanel";
import { CategoryPicker } from "../components/attributes/CategoryPicker";
import { auth } from "../stores/auth";
import { toast } from "../stores/toast";

type AttributeDialogState = {
  mode: AttributeDialogMode;
  attribute: CategoryAttribute | null;
};

type OptionDialogState = {
  mode: AttributeOptionDialogMode;
  attribute: CategoryAttribute;
  option: AttributeOption | null;
};

export function Attributes() {
  const categories = resource(() => 0, () => listCategories());
  const selectedId = signal<string | null>(null);
  const attributeDialog = signal<AttributeDialogState | null>(null);
  const optionDialog = signal<OptionDialogState | null>(null);

  const selectedCategory = computed(
    () =>
      categories()?.find((category) => category.id === selectedId()) ??
      categories()?.[0] ??
      null,
  );

  const attributes = resource<
    string | null,
    CategoryAttribute[]
  >(
    () => selectedCategory()?.id ?? null,
    (categoryId) =>
      categoryId === null
        ? Promise.resolve([] as CategoryAttribute[])
        : listAttributes(categoryId),
  );

  const canCreate = auth.hasPermission("attribute.create");
  const canEdit = auth.hasPermission("attribute.edit");
  const canDelete = auth.hasPermission("attribute.delete");
  const canOptionCreate = auth.hasPermission("attribute.option.create");
  const canOptionEdit = auth.hasPermission("attribute.option.edit");
  const canOptionDelete = auth.hasPermission("attribute.option.delete");

  effect(() => {
    const failure = categories.error() ?? attributes.error();
    if (failure instanceof ApiError && failure.code === 1002) {
      auth.refresh();
    }
  });

  function refreshAttributes() {
    attributes.refetch();
  }

  function openCreateAttribute() {
    const category = selectedCategory();
    if (category === null || !canCreate) {
      return;
    }
    attributeDialog.set({ mode: "create", attribute: null });
  }

  function openAttributeDialog(
    mode: AttributeDialogMode,
    attribute: CategoryAttribute,
  ) {
    if (mode === "edit" && !canEdit) {
      return;
    }
    if (mode === "delete" && !canDelete) {
      return;
    }
    attributeDialog.set({ mode, attribute });
  }

  function openOptionDialog(
    mode: AttributeOptionDialogMode,
    attribute: CategoryAttribute,
    option: AttributeOption | null,
  ) {
    if (mode === "create" && !canOptionCreate) {
      return;
    }
    if (mode === "edit" && !canOptionEdit) {
      return;
    }
    if (mode === "delete" && !canOptionDelete) {
      return;
    }
    optionDialog.set({ mode, attribute, option });
  }

  async function handleAttributeSubmit(input: AttributeDialogSubmit) {
    const category = selectedCategory();
    if (category === null) {
      return;
    }

    try {
      if (input.mode === "create") {
        await createAttribute(category.id, {
          name: input.name,
          input_type: input.inputType,
          is_required: input.isRequired,
          sort_order: input.sortOrder,
        });
        toast.success("类目参数已创建");
      } else {
        const id = input.attributeId;
        if (id === null) {
          return;
        }

        if (input.mode === "edit") {
          await updateAttribute(id, {
            name: input.name,
            input_type: input.inputType,
            is_required: input.isRequired,
            sort_order: input.sortOrder,
          });
          toast.success("类目参数已更新");
        } else {
          await deleteAttribute(id);
          toast.success("类目参数已删除");
        }
      }

      attributeDialog.set(null);
      refreshAttributes();
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === 1002) {
        auth.refresh();
      }
      throw failure;
    }
  }

  async function handleOptionSubmit(input: AttributeOptionDialogSubmit) {
    try {
      if (input.mode === "create") {
        await createAttributeOption(input.attribute.id, {
          value: input.value,
          sort_order: input.sortOrder,
        });
        toast.success("参数选项已创建");
      } else {
        const option = input.option;
        if (option === null) {
          return;
        }

        if (input.mode === "edit") {
          await updateAttributeOption(option.id, {
            value: input.value,
            sort_order: input.sortOrder,
          });
          toast.success("参数选项已更新");
        } else {
          await deleteAttributeOption(option.id);
          toast.success("参数选项已删除");
        }
      }

      optionDialog.set(null);
      refreshAttributes();
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === 1002) {
        auth.refresh();
      }
      throw failure;
    }
  }

  return (
    <View class="w-full flex-1 gap-4 bg-background p-6">
      <View class="gap-1">
        <Text class="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          operator / attributes
        </Text>
        <Text class="text-2xl font-semibold tracking-[0.04em] text-foreground">
          类目参数
        </Text>
        <Text class="text-xs text-muted-foreground">
          按类目维护商品参数；只有叶子类目的参数会出现在商品编辑表单
        </Text>
      </View>

      <View class="min-h-0 flex-1 flex-row gap-4">
        <CategoryPicker
          categories={() => categories() ?? []}
          loading={() => categories.loading()}
          failure={() => categories.error()}
          selectedId={() => selectedCategory()?.id ?? null}
          onSelect={(id) => selectedId.set(id)}
          onRetry={() => categories.refetch()}
        />

        <AttributePanel
          category={selectedCategory}
          attributes={attributes}
          loading={() => attributes.loading()}
          failure={() => attributes.error()}
          canCreate={canCreate}
          canEdit={canEdit}
          canDelete={canDelete}
          canOptionCreate={canOptionCreate}
          canOptionEdit={canOptionEdit}
          canOptionDelete={canOptionDelete}
          onCreate={openCreateAttribute}
          onEdit={(attribute) => openAttributeDialog("edit", attribute)}
          onDelete={(attribute) =>
            openAttributeDialog("delete", attribute)
          }
          onCreateOption={(attribute) =>
            openOptionDialog("create", attribute, null)
          }
          onEditOption={(attribute, option) =>
            openOptionDialog("edit", attribute, option)
          }
          onDeleteOption={(attribute, option) =>
            openOptionDialog("delete", attribute, option)
          }
          onRefresh={refreshAttributes}
        />
      </View>

      {() => {
        const current = attributeDialog();
        if (current === null) {
          return null;
        }

        return (
          <AttributeDialog
            mode={current.mode}
            attribute={current.attribute}
            onClose={() => attributeDialog.set(null)}
            onSubmit={handleAttributeSubmit}
          />
        );
      }}

      {() => {
        const current = optionDialog();
        if (current === null) {
          return null;
        }

        return (
          <AttributeOptionDialog
            mode={current.mode}
            attribute={current.attribute}
            option={current.option}
            onClose={() => optionDialog.set(null)}
            onSubmit={handleOptionSubmit}
          />
        );
      }}
    </View>
  );
}
