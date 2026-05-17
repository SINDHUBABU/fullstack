package com.artverse.service;

import com.artverse.entity.UserActivity;
import com.artverse.repository.UserActivityRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class UserActivityService {

    @Autowired
    private UserActivityRepository userActivityRepository;

    @Transactional
    public void logActivity(String username, String activityType, String details) {
        UserActivity activity = UserActivity.builder()
                .username(username)
                .activityType(activityType)
                .details(details)
                .timestamp(LocalDateTime.now())
                .build();
        userActivityRepository.save(activity);
    }

    @Transactional(readOnly = true)
    public List<UserActivity> getAllActivities() {
        return userActivityRepository.findAllByOrderByTimestampDesc();
    }
}
