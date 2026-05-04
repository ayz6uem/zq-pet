package com.zqpet.common.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.util.Collections;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "分页响应结果")
public class PageResult<T> implements Serializable {

    @Schema(description = "数据列表")
    private List<T> records;

    @Schema(description = "总记录数")
    private Long total;

    @Schema(description = "总页数")
    private Long totalPages;

    @Schema(description = "当前页")
    private Long current;

    @Schema(description = "每页大小")
    private Long size;

    @Schema(description = "是否有下一页")
    private Boolean hasNext;

    @Schema(description = "是否有上一页")
    private Boolean hasPrevious;

    public static <T> PageResult<T> empty() {
        return PageResult.<T>builder()
                .records(Collections.emptyList())
                .total(0L)
                .totalPages(0L)
                .current(1L)
                .size(10L)
                .hasNext(false)
                .hasPrevious(false)
                .build();
    }

    public static <T> PageResult<T> of(List<T> records, Long total, Long current, Long size) {
        long totalPages = total > 0 ? (total + size - 1) / size : 0;
        return PageResult.<T>builder()
                .records(records)
                .total(total)
                .totalPages(totalPages)
                .current(current)
                .size(size)
                .hasNext(current < totalPages)
                .hasPrevious(current > 1)
                .build();
    }
}
