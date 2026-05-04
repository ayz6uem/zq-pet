package com.zqpet.service;

import com.zqpet.common.exception.BusinessException;
import com.zqpet.entity.dto.ApplicationCreateDTO;
import com.zqpet.entity.dto.ApplicationProgressDTO;
import com.zqpet.entity.dto.ApplicationResponseDTO;
import com.zqpet.entity.entity.*;
import com.zqpet.entity.enums.*;
import com.zqpet.mapper.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("领养申请服务测试")
class AdoptionApplicationServiceTest {

    @Mock
    private AdoptionApplicationMapper applicationMapper;

    @Mock
    private AdopterProfileMapper adopterProfileMapper;

    @Mock
    private PetMapper petMapper;

    @Mock
    private AdoptionFollowUpMapper followUpMapper;

    @Mock
    private PetService petService;

    @Mock
    private AdoptionFollowUpService followUpService;

    @InjectMocks
    private AdoptionApplicationServiceImpl applicationService;

    private AdopterProfile verifiedAdopter;
    private AdopterProfile pendingAdopter;
    private Pet availablePet;
    private Pet adoptedPet;
    private Pet reservedPet;
    private Shelter shelter;

    @BeforeEach
    void setUp() {
        verifiedAdopter = AdopterProfile.builder()
                .id(1L)
                .userId(1L)
                .name("张三")
                .phone("13800138000")
                .email("zhangsan@test.com")
                .idCard("110101199001011234")
                .address("北京市朝阳区")
                .housingType(HousingType.APARTMENT)
                .hasOtherPets(false)
                .hasChildren(false)
                .experienceLevel(ExperienceLevel.BEGINNER)
                .status(AdopterProfileStatus.VERIFIED)
                .createdAt(LocalDateTime.now())
                .build();

        pendingAdopter = AdopterProfile.builder()
                .id(2L)
                .userId(2L)
                .name("李四")
                .phone("13800138001")
                .email("lisi@test.com")
                .idCard("110101199001011235")
                .address("北京市海淀区")
                .housingType(HousingType.DORM)
                .hasOtherPets(false)
                .hasChildren(false)
                .experienceLevel(ExperienceLevel.FIRST_TIME)
                .status(AdopterProfileStatus.PENDING)
                .createdAt(LocalDateTime.now())
                .build();

        shelter = Shelter.builder()
                .id(1L)
                .name("爱心救助站")
                .address("北京市朝阳区XX路")
                .contactName("王站长")
                .contactPhone("13900139000")
                .status(ShelterStatus.ACTIVE)
                .build();

        availablePet = Pet.builder()
                .id(1L)
                .name("小白")
                .species(Species.CAT)
                .breed("橘猫")
                .gender(Gender.MALE)
                .ageMonths(12)
                .weight(4.5)
                .color("橘色")
                .isNeutered(true)
                .isVaccinated(true)
                .healthStatus(HealthStatus.HEALTHY)
                .personality(Personality.FRIENDLY)
                .images("[\"http://test.com/cat1.jpg\"]")
                .description("可爱的橘猫")
                .rescueStory("被救助的流浪猫")
                .status(PetStatus.AVAILABLE)
                .shelterId(1L)
                .createdAt(LocalDateTime.now())
                .build();

        adoptedPet = Pet.builder()
                .id(2L)
                .name("小黑")
                .species(Species.DOG)
                .status(PetStatus.ADOPTED)
                .shelterId(1L)
                .build();

        reservedPet = Pet.builder()
                .id(3L)
                .name("小花")
                .species(Species.CAT)
                .status(PetStatus.RESERVED)
                .shelterId(1L)
                .build();
    }

    @Test
    @DisplayName("测试提交申请 - 未认证领养人应该被拒绝")
    void testSubmitApplication_UnverifiedAdopter_ShouldThrowException() {
        Long userId = 2L;
        ApplicationCreateDTO dto = new ApplicationCreateDTO();
        dto.setPetId(1L);

        when(adopterProfileMapper.selectOne(any())).thenReturn(pendingAdopter);

        BusinessException exception = assertThrows(BusinessException.class,
                () -> applicationService.submitApplication(userId, dto));

        assertEquals("领养人认证未通过", exception.getMessage());
        verify(applicationMapper, never()).insert(any());
    }

    @Test
    @DisplayName("测试提交申请 - 领养人资料不存在")
    void testSubmitApplication_NoProfile_ShouldThrowException() {
        Long userId = 999L;
        ApplicationCreateDTO dto = new ApplicationCreateDTO();
        dto.setPetId(1L);

        when(adopterProfileMapper.selectOne(any())).thenReturn(null);

        BusinessException exception = assertThrows(BusinessException.class,
                () -> applicationService.submitApplication(userId, dto));

        assertEquals("领养人资料不存在", exception.getMessage());
        verify(applicationMapper, never()).insert(any());
    }

    @Test
    @DisplayName("测试提交申请 - 宠物不存在")
    void testSubmitApplication_PetNotExists_ShouldThrowException() {
        Long userId = 1L;
        ApplicationCreateDTO dto = new ApplicationCreateDTO();
        dto.setPetId(999L);

        when(adopterProfileMapper.selectOne(any())).thenReturn(verifiedAdopter);
        when(petMapper.selectById(999L)).thenReturn(null);

        BusinessException exception = assertThrows(BusinessException.class,
                () -> applicationService.submitApplication(userId, dto));

        assertEquals("宠物不存在", exception.getMessage());
        verify(applicationMapper, never()).insert(any());
    }

    @Test
    @DisplayName("测试提交申请 - 已领养宠物不可申请")
    void testSubmitApplication_AdoptedPet_ShouldThrowException() {
        Long userId = 1L;
        ApplicationCreateDTO dto = new ApplicationCreateDTO();
        dto.setPetId(2L);

        when(adopterProfileMapper.selectOne(any())).thenReturn(verifiedAdopter);
        when(petMapper.selectById(2L)).thenReturn(adoptedPet);

        BusinessException exception = assertThrows(BusinessException.class,
                () -> applicationService.submitApplication(userId, dto));

        assertEquals("该宠物已被领养", exception.getMessage());
        verify(applicationMapper, never()).insert(any());
    }

    @Test
    @DisplayName("测试提交申请 - 已预约宠物不可申请")
    void testSubmitApplication_ReservedPet_ShouldThrowException() {
        Long userId = 1L;
        ApplicationCreateDTO dto = new ApplicationCreateDTO();
        dto.setPetId(3L);

        when(adopterProfileMapper.selectOne(any())).thenReturn(verifiedAdopter);
        when(petMapper.selectById(3L)).thenReturn(reservedPet);

        BusinessException exception = assertThrows(BusinessException.class,
                () -> applicationService.submitApplication(userId, dto));

        assertEquals("该宠物已被预约", exception.getMessage());
        verify(applicationMapper, never()).insert(any());
    }

    @Test
    @DisplayName("测试提交申请 - 已有活跃申请时不可重复申请")
    void testSubmitApplication_ActiveApplicationExists_ShouldThrowException() {
        Long userId = 1L;
        ApplicationCreateDTO dto = new ApplicationCreateDTO();
        dto.setPetId(1L);

        AdoptionApplication activeApplication = AdoptionApplication.builder()
                .id(1L)
                .petId(1L)
                .adopterId(verifiedAdopter.getId())
                .status(ApplicationStatus.SUBMITTED)
                .build();

        when(adopterProfileMapper.selectOne(any())).thenReturn(verifiedAdopter);
        when(petMapper.selectById(1L)).thenReturn(availablePet);
        when(applicationMapper.selectList(any())).thenReturn(Collections.singletonList(activeApplication));

        BusinessException exception = assertThrows(BusinessException.class,
                () -> applicationService.submitApplication(userId, dto));

        assertEquals("您已有该宠物的活跃申请", exception.getMessage());
        verify(applicationMapper, never()).insert(any());
    }

    @Test
    @DisplayName("测试提交申请 - 成功场景")
    void testSubmitApplication_Success() {
        Long userId = 1L;
        ApplicationCreateDTO dto = new ApplicationCreateDTO();
        dto.setPetId(1L);
        dto.setApplicationForm("{\"reason\":\"喜欢小动物\"}");

        when(adopterProfileMapper.selectOne(any())).thenReturn(verifiedAdopter);
        when(petMapper.selectById(1L)).thenReturn(availablePet);
        when(applicationMapper.selectList(any())).thenReturn(Collections.emptyList());
        when(applicationMapper.insert(any())).thenAnswer(invocation -> {
            AdoptionApplication app = invocation.getArgument(0);
            app.setId(1L);
            return 1;
        });

        ApplicationResponseDTO result = applicationService.submitApplication(userId, dto);

        assertNotNull(result);
        assertEquals(ApplicationStatus.SUBMITTED, result.getStatus());
        assertEquals(availablePet.getId(), result.getPetId());
        assertEquals(verifiedAdopter.getId(), result.getAdopterId());

        ArgumentCaptor<AdoptionApplication> captor = ArgumentCaptor.forClass(AdoptionApplication.class);
        verify(applicationMapper).insert(captor.capture());
        AdoptionApplication savedApp = captor.getValue();

        assertEquals(ApplicationStatus.SUBMITTED, savedApp.getStatus());
        assertEquals(availablePet.getId(), savedApp.getPetId());
        assertEquals(verifiedAdopter.getId(), savedApp.getAdopterId());
        assertEquals(availablePet.getShelterId(), savedApp.getShelterId());
    }

    @Test
    @DisplayName("测试状态流转 - SUBMITTED -> UNDER_REVIEW")
    void testStatusTransition_SubmittedToUnderReview() {
        assertTrue(ApplicationStatus.SUBMITTED.canTransitionTo(ApplicationStatus.UNDER_REVIEW));
        assertTrue(ApplicationStatus.SUBMITTED.canTransitionTo(ApplicationStatus.REJECTED));
        assertTrue(ApplicationStatus.SUBMITTED.canTransitionTo(ApplicationStatus.CANCELLED));
    }

    @Test
    @DisplayName("测试状态流转 - UNDER_REVIEW -> HOME_VISIT_SCHEDULED")
    void testStatusTransition_UnderReviewToHomeVisit() {
        assertTrue(ApplicationStatus.UNDER_REVIEW.canTransitionTo(ApplicationStatus.HOME_VISIT_SCHEDULED));
        assertTrue(ApplicationStatus.UNDER_REVIEW.canTransitionTo(ApplicationStatus.REJECTED));
        assertTrue(ApplicationStatus.UNDER_REVIEW.canTransitionTo(ApplicationStatus.CANCELLED));
    }

    @Test
    @DisplayName("测试状态流转 - HOME_VISIT_SCHEDULED -> APPROVED")
    void testStatusTransition_HomeVisitToApproved() {
        assertTrue(ApplicationStatus.HOME_VISIT_SCHEDULED.canTransitionTo(ApplicationStatus.APPROVED));
        assertTrue(ApplicationStatus.HOME_VISIT_SCHEDULED.canTransitionTo(ApplicationStatus.REJECTED));
        assertTrue(ApplicationStatus.HOME_VISIT_SCHEDULED.canTransitionTo(ApplicationStatus.CANCELLED));
    }

    @Test
    @DisplayName("测试状态流转 - APPROVED -> ADOPTED")
    void testStatusTransition_ApprovedToAdopted() {
        assertTrue(ApplicationStatus.APPROVED.canTransitionTo(ApplicationStatus.ADOPTED));
        assertFalse(ApplicationStatus.APPROVED.canTransitionTo(ApplicationStatus.SUBMITTED));
    }

    @Test
    @DisplayName("测试终止状态")
    void testTerminalStatus() {
        assertTrue(ApplicationStatus.ADOPTED.isTerminal());
        assertTrue(ApplicationStatus.REJECTED.isTerminal());
        assertTrue(ApplicationStatus.CANCELLED.isTerminal());

        assertFalse(ApplicationStatus.SUBMITTED.isTerminal());
        assertFalse(ApplicationStatus.UNDER_REVIEW.isTerminal());
        assertFalse(ApplicationStatus.HOME_VISIT_SCHEDULED.isTerminal());
        assertFalse(ApplicationStatus.APPROVED.isTerminal());
    }

    @Test
    @DisplayName("测试审核申请 - 通过")
    void testReviewApplication_Approve() {
        Long applicationId = 1L;
        String comment = "资料审核通过，进入下一阶段";

        AdoptionApplication application = AdoptionApplication.builder()
                .id(applicationId)
                .petId(1L)
                .adopterId(1L)
                .shelterId(1L)
                .status(ApplicationStatus.SUBMITTED)
                .createdAt(LocalDateTime.now())
                .build();

        when(applicationMapper.selectById(applicationId)).thenReturn(application);
        when(petMapper.selectById(1L)).thenReturn(availablePet);
        when(applicationMapper.updateById(any())).thenReturn(1);

        ApplicationResponseDTO result = applicationService.reviewApplication(applicationId, comment, true);

        assertNotNull(result);
        assertEquals(ApplicationStatus.UNDER_REVIEW, result.getStatus());

        ArgumentCaptor<AdoptionApplication> captor = ArgumentCaptor.forClass(AdoptionApplication.class);
        verify(applicationMapper).updateById(captor.capture());
        AdoptionApplication updatedApp = captor.getValue();

        assertEquals(ApplicationStatus.UNDER_REVIEW, updatedApp.getStatus());
        assertEquals(comment, updatedApp.getReviewComment());
    }

    @Test
    @DisplayName("测试审核申请 - 拒绝")
    void testReviewApplication_Reject() {
        Long applicationId = 1L;
        String comment = "资料不完整";

        AdoptionApplication application = AdoptionApplication.builder()
                .id(applicationId)
                .petId(1L)
                .adopterId(1L)
                .shelterId(1L)
                .status(ApplicationStatus.SUBMITTED)
                .createdAt(LocalDateTime.now())
                .build();

        when(applicationMapper.selectById(applicationId)).thenReturn(application);
        when(petMapper.selectById(1L)).thenReturn(availablePet);
        when(applicationMapper.updateById(any())).thenReturn(1);

        ApplicationResponseDTO result = applicationService.reviewApplication(applicationId, comment, false);

        assertNotNull(result);
        assertEquals(ApplicationStatus.REJECTED, result.getStatus());

        ArgumentCaptor<AdoptionApplication> captor = ArgumentCaptor.forClass(AdoptionApplication.class);
        verify(applicationMapper).updateById(captor.capture());
        AdoptionApplication updatedApp = captor.getValue();

        assertEquals(ApplicationStatus.REJECTED, updatedApp.getStatus());
        assertEquals(comment, updatedApp.getReviewComment());
    }

    @Test
    @DisplayName("测试批准领养 - 宠物状态联动为 RESERVED")
    void testApproveApplication_PetStatusBecomesReserved() {
        Long applicationId = 1L;

        AdoptionApplication application = AdoptionApplication.builder()
                .id(applicationId)
                .petId(1L)
                .adopterId(1L)
                .shelterId(1L)
                .status(ApplicationStatus.HOME_VISIT_SCHEDULED)
                .createdAt(LocalDateTime.now())
                .build();

        when(applicationMapper.selectById(applicationId)).thenReturn(application);
        when(petMapper.selectById(1L)).thenReturn(availablePet);
        when(applicationMapper.updateById(any())).thenReturn(1);

        ApplicationResponseDTO result = applicationService.approveApplication(applicationId, "家访通过");

        assertNotNull(result);
        assertEquals(ApplicationStatus.APPROVED, result.getStatus());

        verify(petService).updatePetStatus(eq(1L), eq(PetStatus.RESERVED));
    }

    @Test
    @DisplayName("测试完成领养 - 宠物状态联动为 ADOPTED，自动创建回访计划")
    void testCompleteAdoption_PetStatusBecomesAdopted_AndCreateFollowUpPlan() {
        Long applicationId = 1L;

        AdoptionApplication application = AdoptionApplication.builder()
                .id(applicationId)
                .petId(1L)
                .adopterId(1L)
                .shelterId(1L)
                .status(ApplicationStatus.APPROVED)
                .createdAt(LocalDateTime.now())
                .build();

        when(applicationMapper.selectById(applicationId)).thenReturn(application);
        when(petMapper.selectById(1L)).thenReturn(availablePet);
        when(applicationMapper.updateById(any())).thenReturn(1);

        ApplicationResponseDTO result = applicationService.completeAdoption(applicationId);

        assertNotNull(result);
        assertEquals(ApplicationStatus.ADOPTED, result.getStatus());
        assertNotNull(result.getAdoptedAt());

        verify(petService).updatePetStatus(eq(1L), eq(PetStatus.ADOPTED));
        verify(followUpService).createScheduledFollowUps(eq(applicationId), any(LocalDateTime.class));
    }

    @Test
    @DisplayName("测试取消申请 - 已预约宠物需要恢复状态")
    void testCancelApplication_ReservedPetShouldBeReleased() {
        Long applicationId = 1L;
        Long userId = 1L;

        AdoptionApplication application = AdoptionApplication.builder()
                .id(applicationId)
                .petId(1L)
                .adopterId(verifiedAdopter.getId())
                .shelterId(1L)
                .status(ApplicationStatus.APPROVED)
                .createdAt(LocalDateTime.now())
                .build();

        when(applicationMapper.selectById(applicationId)).thenReturn(application);
        when(adopterProfileMapper.selectOne(any())).thenReturn(verifiedAdopter);
        when(petMapper.selectById(1L)).thenReturn(reservedPet);
        when(applicationMapper.updateById(any())).thenReturn(1);

        ApplicationResponseDTO result = applicationService.cancelApplication(applicationId, userId);

        assertNotNull(result);
        assertEquals(ApplicationStatus.CANCELLED, result.getStatus());

        verify(petService).updatePetStatus(eq(1L), eq(PetStatus.AVAILABLE));
    }

    @Test
    @DisplayName("测试获取申请进度时间线")
    void testGetApplicationProgress_Timeline() {
        Long applicationId = 1L;

        AdoptionApplication application = AdoptionApplication.builder()
                .id(applicationId)
                .petId(1L)
                .adopterId(1L)
                .shelterId(1L)
                .status(ApplicationStatus.UNDER_REVIEW)
                .reviewComment("资料审核通过")
                .createdAt(LocalDateTime.now().minusDays(5))
                .build();

        when(applicationMapper.selectById(applicationId)).thenReturn(application);
        when(petMapper.selectById(1L)).thenReturn(availablePet);
        when(followUpMapper.selectList(any())).thenReturn(Collections.emptyList());

        ApplicationProgressDTO progress = applicationService.getApplicationProgress(applicationId);

        assertNotNull(progress);
        assertEquals(ApplicationStatus.UNDER_REVIEW, progress.getCurrentStatus());
        assertFalse(progress.getTimeline().isEmpty());

        System.out.println("时间线项目数量: " + progress.getTimeline().size());
        progress.getTimeline().forEach(item -> {
            System.out.println("状态: " + item.getStatus() + ", 描述: " + item.getDescription());
        });
    }
}
