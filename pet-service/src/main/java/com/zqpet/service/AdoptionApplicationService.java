package com.zqpet.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.zqpet.entity.dto.*;
import com.zqpet.entity.entity.AdopterProfile;
import com.zqpet.entity.entity.AdoptionApplication;
import com.zqpet.entity.entity.Pet;

import java.time.LocalDate;
import java.util.List;

public interface AdoptionApplicationService {

    ApplicationResponseDTO submitApplication(Long userId, ApplicationCreateDTO dto);

    Page<ApplicationResponseDTO> getMyApplications(Long userId, Long current, Long size);

    ApplicationProgressDTO getApplicationProgress(Long applicationId);

    ApplicationResponseDTO getApplicationById(Long applicationId);

    AdoptionApplication getApplicationEntityById(Long applicationId);

    ApplicationResponseDTO reviewApplication(Long applicationId, String comment, Boolean passed);

    ApplicationResponseDTO scheduleHomeVisit(Long applicationId, LocalDate visitDate);

    ApplicationResponseDTO approveApplication(Long applicationId, String comment);

    ApplicationResponseDTO rejectApplication(Long applicationId, String comment);

    ApplicationResponseDTO cancelApplication(Long applicationId, Long userId);

    ApplicationResponseDTO completeAdoption(Long applicationId);

    boolean canApplyForPet(Pet pet, AdopterProfile adopter);

    void validateApplicationEligibility(Pet pet, AdopterProfile adopter);

    boolean hasActiveApplicationForPet(Long adopterId, Long petId);

    List<ApplicationResponseDTO> getApplicationsByShelterId(Long shelterId, Long current, Long size);
}
