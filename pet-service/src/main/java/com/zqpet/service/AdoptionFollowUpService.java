package com.zqpet.service;

import com.zqpet.entity.dto.FollowUpCreateDTO;
import com.zqpet.entity.dto.FollowUpResponseDTO;
import com.zqpet.entity.entity.AdoptionApplication;
import com.zqpet.entity.entity.AdoptionFollowUp;

import java.util.List;

public interface AdoptionFollowUpService {

    FollowUpResponseDTO createFollowUp(FollowUpCreateDTO dto);

    FollowUpResponseDTO createFollowUp(AdoptionFollowUp followUp);

    List<FollowUpResponseDTO> getFollowUpsByApplicationId(Long applicationId);

    void createScheduledFollowUps(AdoptionApplication application);

    AdoptionFollowUp buildScheduledFollowUp(Long applicationId, int daysAfterAdoption, String type);
}
