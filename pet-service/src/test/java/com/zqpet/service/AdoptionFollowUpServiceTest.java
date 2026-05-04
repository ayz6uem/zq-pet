package com.zqpet.service;

import com.zqpet.entity.dto.FollowUpResponseDTO;
import com.zqpet.entity.entity.AdoptionApplication;
import com.zqpet.entity.entity.AdoptionFollowUp;
import com.zqpet.entity.enums.ApplicationStatus;
import com.zqpet.entity.enums.FollowUpType;
import com.zqpet.entity.enums.PetStatusAfterAdoption;
import com.zqpet.mapper.AdoptionApplicationMapper;
import com.zqpet.mapper.AdoptionFollowUpMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("回访服务测试")
class AdoptionFollowUpServiceTest {

    @Mock
    private AdoptionFollowUpMapper followUpMapper;

    @Mock
    private AdoptionApplicationMapper applicationMapper;

    @InjectMocks
    private AdoptionFollowUpServiceImpl followUpService;

    private AdoptionApplication application;

    @BeforeEach
    void setUp() {
        application = AdoptionApplication.builder()
                .id(1L)
                .petId(1L)
                .adopterId(1L)
                .shelterId(1L)
                .status(ApplicationStatus.ADOPTED)
                .adoptedAt(LocalDateTime.now())
                .createdAt(LocalDateTime.now().minusDays(10))
                .build();
    }

    @Test
    @DisplayName("测试自动创建回访计划 - 应该创建 3 个计划回访")
    void testCreateScheduledFollowUps_ShouldCreateThreeFollowUps() {
        Long applicationId = 1L;
        LocalDateTime adoptedAt = LocalDateTime.now();

        when(applicationMapper.selectById(applicationId)).thenReturn(application);

        followUpService.createScheduledFollowUps(applicationId, adoptedAt);

        ArgumentCaptor<AdoptionFollowUp> captor = ArgumentCaptor.forClass(AdoptionFollowUp.class);
        verify(followUpMapper, times(3)).insert(captor.capture());

        List<AdoptionFollowUp> followUps = captor.getAllValues();

        assertEquals(3, followUps.size());

        LocalDate weekLater = adoptedAt.toLocalDate().plusDays(7);
        LocalDate monthLater = adoptedAt.toLocalDate().plusDays(30);
        LocalDate threeMonthsLater = adoptedAt.toLocalDate().plusDays(90);

        assertTrue(followUps.stream()
                .anyMatch(f -> f.getFollowUpType() == FollowUpType.PHONE
                        && f.getFollowUpDate().equals(weekLater)),
                "应该有 1 周后的电话回访");

        assertTrue(followUps.stream()
                .anyMatch(f -> f.getFollowUpType() == FollowUpType.HOME_VISIT
                        && f.getFollowUpDate().equals(monthLater)),
                "应该有 1 个月后的家访回访");

        assertTrue(followUps.stream()
                .anyMatch(f -> f.getFollowUpType() == FollowUpType.PHOTO_UPDATE
                        && f.getFollowUpDate().equals(threeMonthsLater)),
                "应该有 3 个月后的照片更新回访");

        followUps.forEach(f -> {
            assertTrue(f.getIsScheduled(), "计划回访应该标记为 isScheduled=true");
            assertNull(f.getNotes(), "计划回访不应该有备注");
        });

        System.out.println("回访计划数量: " + followUps.size());
        followUps.forEach(f -> {
            System.out.println("类型: " + f.getFollowUpType()
                    + ", 日期: " + f.getFollowUpDate()
                    + ", 是否计划: " + f.getIsScheduled());
        });
    }

    @Test
    @DisplayName("测试获取回访记录列表")
    void testGetFollowUpsByApplicationId() {
        Long applicationId = 1L;

        AdoptionFollowUp followUp1 = AdoptionFollowUp.builder()
                .id(1L)
                .applicationId(applicationId)
                .followUpDate(LocalDate.now().minusDays(7))
                .followUpType(FollowUpType.PHONE)
                .petStatus(PetStatusAfterAdoption.ADJUSTING_WELL)
                .notes("适应良好")
                .isScheduled(false)
                .createdAt(LocalDateTime.now().minusDays(7))
                .build();

        AdoptionFollowUp followUp2 = AdoptionFollowUp.builder()
                .id(2L)
                .applicationId(applicationId)
                .followUpDate(LocalDate.now().minusDays(3))
                .followUpType(FollowUpType.HOME_VISIT)
                .petStatus(PetStatusAfterAdoption.NEEDS_SUPPORT)
                .notes("需要更多关注")
                .isScheduled(false)
                .createdAt(LocalDateTime.now().minusDays(3))
                .build();

        when(followUpMapper.selectList(any())).thenReturn(List.of(followUp1, followUp2));

        List<FollowUpResponseDTO> results = followUpService.getFollowUpsByApplicationId(applicationId);

        assertNotNull(results);
        assertEquals(2, results.size());

        FollowUpResponseDTO first = results.get(0);
        assertEquals(FollowUpType.PHONE, first.getFollowUpType());
        assertEquals(PetStatusAfterAdoption.ADJUSTING_WELL, first.getPetStatus());
        assertEquals("适应良好", first.getNotes());
    }

    @Test
    @DisplayName("测试回访计划日期计算")
    void testBuildScheduledFollowUp_DateCalculation() {
        LocalDateTime adoptedAt = LocalDateTime.of(2024, 1, 15, 10, 0);

        ArgumentCaptor<AdoptionFollowUp> captor = ArgumentCaptor.forClass(AdoptionFollowUp.class);

        when(applicationMapper.selectById(anyLong())).thenReturn(application);
        doAnswer(invocation -> {
            AdoptionFollowUp followUp = invocation.getArgument(0);
            captor.capture();
            return 1;
        }).when(followUpMapper).insert(any());

        followUpService.createScheduledFollowUps(1L, adoptedAt);

        List<AdoptionFollowUp> followUps = captor.getAllValues();

        AdoptionFollowUp weekFollowUp = followUps.stream()
                .filter(f -> f.getFollowUpType() == FollowUpType.PHONE)
                .findFirst()
                .orElseThrow();

        AdoptionFollowUp monthFollowUp = followUps.stream()
                .filter(f -> f.getFollowUpType() == FollowUpType.HOME_VISIT)
                .findFirst()
                .orElseThrow();

        AdoptionFollowUp photoFollowUp = followUps.stream()
                .filter(f -> f.getFollowUpType() == FollowUpType.PHOTO_UPDATE)
                .findFirst()
                .orElseThrow();

        assertEquals(LocalDate.of(2024, 1, 22), weekFollowUp.getFollowUpDate(),
                "1周回访应该在 2024-01-22");
        assertEquals(LocalDate.of(2024, 2, 14), monthFollowUp.getFollowUpDate(),
                "1个月回访应该在 2024-02-14");
        assertEquals(LocalDate.of(2024, 4, 14), photoFollowUp.getFollowUpDate(),
                "3个月回访应该在 2024-04-14");
    }

    @Test
    @DisplayName("测试空回访记录列表")
    void testGetFollowUpsByApplicationId_EmptyList() {
        Long applicationId = 999L;

        when(followUpMapper.selectList(any())).thenReturn(Collections.emptyList());

        List<FollowUpResponseDTO> results = followUpService.getFollowUpsByApplicationId(applicationId);

        assertNotNull(results);
        assertTrue(results.isEmpty());
    }
}
