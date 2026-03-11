package com.expensetracker.service.impl;

import com.expensetracker.dto.CategoryDTO;
import com.expensetracker.entity.Category;
import com.expensetracker.entity.User;
import com.expensetracker.exception.ResourceNotFoundException;
import com.expensetracker.repository.CategoryRepository;
import com.expensetracker.service.CategoryService;
import com.expensetracker.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final UserService userService;

    @Override
    public List<CategoryDTO> getAllCategories() {
        User user = userService.getCurrentUser();
        return categoryRepository.findByUserIdOrderBySortOrderAsc(user.getId())
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<CategoryDTO> getCategoriesByType(Category.TransactionType type) {
        User user = userService.getCurrentUser();
        return categoryRepository.findByUserIdAndType(user.getId(), type)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public CategoryDTO getCategoryById(Long id) {
        User user = userService.getCurrentUser();
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", id));

        if (!category.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Category", "id", id);
        }

        return toDTO(category);
    }

    @Override
    @Transactional
    public CategoryDTO createCategory(CategoryDTO categoryDTO) {
        User user = userService.getCurrentUser();

        if (categoryRepository.existsByUserIdAndName(user.getId(), categoryDTO.getName())) {
            throw new IllegalArgumentException("分类名称已存在");
        }

        Category category = Category.builder()
                .user(user)
                .name(categoryDTO.getName())
                .type(categoryDTO.getType())
                .icon(categoryDTO.getIcon())
                .color(categoryDTO.getColor())
                .sortOrder(categoryDTO.getSortOrder() != null ? categoryDTO.getSortOrder() : 0)
                .isDefault(false)
                .build();

        category = categoryRepository.save(category);
        return toDTO(category);
    }

    @Override
    @Transactional
    public CategoryDTO updateCategory(Long id, CategoryDTO categoryDTO) {
        User user = userService.getCurrentUser();
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", id));

        if (!category.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Category", "id", id);
        }

        if (category.getIsDefault()) {
            throw new IllegalArgumentException("默认分类不可修改");
        }

        if (categoryDTO.getName() != null) {
            category.setName(categoryDTO.getName());
        }
        if (categoryDTO.getIcon() != null) {
            category.setIcon(categoryDTO.getIcon());
        }
        if (categoryDTO.getColor() != null) {
            category.setColor(categoryDTO.getColor());
        }
        if (categoryDTO.getSortOrder() != null) {
            category.setSortOrder(categoryDTO.getSortOrder());
        }

        category = categoryRepository.save(category);
        return toDTO(category);
    }

    @Override
    @Transactional
    public void deleteCategory(Long id) {
        User user = userService.getCurrentUser();
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", id));

        if (!category.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Category", "id", id);
        }

        if (category.getIsDefault()) {
            throw new IllegalArgumentException("默认分类不可删除");
        }

        categoryRepository.delete(category);
    }

    @Override
    @Transactional
    public void initDefaultCategories(Long userId) {
        User user = userService.getUserById(userId);

        // 默认支出分类
        List<String[]> expenseCategories = Arrays.asList(
                new String[]{"餐饮", "restaurant", "#FF6B6B"},
                new String[]{"交通", "directions_car", "#4ECDC4"},
                new String[]{"购物", "shopping_cart", "#45B7D1"},
                new String[]{"娱乐", "sports_esports", "#96CEB4"},
                new String[]{"医疗", "local_hospital", "#FFEAA7"},
                new String[]{"教育", "school", "#DDA0DD"},
                new String[]{"居住", "home", "#98D8C8"},
                new String[]{"通讯", "phone", "#F7DC6F"},
                new String[]{"其他支出", "more_horiz", "#BDC3C7"}
        );

        // 默认收入分类
        List<String[]> incomeCategories = Arrays.asList(
                new String[]{"工资", "account_balance_wallet", "#2ECC71"},
                new String[]{"奖金", "card_giftcard", "#F39C12"},
                new String[]{"投资", "trending_up", "#3498DB"},
                new String[]{"兼职", "work", "#9B59B6"},
                new String[]{"其他收入", "more_horiz", "#1ABC9C"}
        );

        int sortOrder = 0;
        for (String[] cat : expenseCategories) {
            Category category = Category.builder()
                    .user(user)
                    .name(cat[0])
                    .type(Category.TransactionType.EXPENSE)
                    .icon(cat[1])
                    .color(cat[2])
                    .sortOrder(sortOrder++)
                    .isDefault(true)
                    .build();
            categoryRepository.save(category);
        }

        sortOrder = 0;
        for (String[] cat : incomeCategories) {
            Category category = Category.builder()
                    .user(user)
                    .name(cat[0])
                    .type(Category.TransactionType.INCOME)
                    .icon(cat[1])
                    .color(cat[2])
                    .sortOrder(sortOrder++)
                    .isDefault(true)
                    .build();
            categoryRepository.save(category);
        }
    }

    private CategoryDTO toDTO(Category category) {
        return CategoryDTO.builder()
                .id(category.getId())
                .name(category.getName())
                .type(category.getType())
                .icon(category.getIcon())
                .color(category.getColor())
                .sortOrder(category.getSortOrder())
                .isDefault(category.getIsDefault())
                .build();
    }
}