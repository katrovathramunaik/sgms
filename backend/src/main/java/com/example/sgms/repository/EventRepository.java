package com.example.sgms.repository;

import com.example.sgms.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findByStatus(String status);

    List<Event> findByBoardId(Long boardId);

    List<Event> findByClubId(Long clubId);

    List<Event> findByCreatedById(Long createdById);
}
