package com.expensetracker.dto;

import com.expensetracker.entity.Category;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CategoryDTO {

    private Long id;

    @NotBlank(message = "分类名称不能为空")
    @Size(max = 50, message = "分类名称长度不能超过50个字符")
    private String name;

    @NotNull(message = "分类类型不能为空")
    private Category.TransactionType type;

    @Size(max = 50, message = "图标长度不能超过50个字符")
    private String icon;

    @Size(max = 20, message = "颜色长度不能超过20个字符")
    private String color;

    private Integer sortOrder;

    private Boolean isDefault;
}