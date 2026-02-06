package com.clarity.todo.service;

import com.clarity.todo.domain.Task;
import com.clarity.todo.domain.TaskRepository;
import com.clarity.todo.domain.TaskStatus;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
public class TaskService {
  private static final Logger logger = LoggerFactory.getLogger(TaskService.class);
  private final TaskRepository repository;

  public TaskService(TaskRepository repository) {
    this.repository = repository;
  }

  public List<Task> listTasks(String query) {
    if (query == null || query.isBlank()) {
      return repository.findAll();
    }
    return repository.findByTitleContainingIgnoreCase(query.trim());
  }

  public Task getTask(UUID id) {
    return repository.findById(id).orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Task not found"));
  }

  @Transactional
  public Task createTask(Task task) {
    if (task.getStatus() == null) {
      task.setStatus(TaskStatus.IN_PROGRESS);
    }
    Task saved = repository.save(task);
    logger.info("Created task id={} status={}", saved.getId(), saved.getStatus());
    return saved;
  }

  @Transactional
  public Task updateTask(UUID id, Task updates) {
    Task existing = getTask(id);
    existing.setTitle(updates.getTitle());
    existing.setDescription(updates.getDescription());
    existing.setDueDate(updates.getDueDate());
    existing.setPriority(updates.getPriority());
    existing.setStatus(updates.getStatus() == null ? existing.getStatus() : updates.getStatus());
    Task saved = repository.save(existing);
    logger.info("Updated task id={} status={}", saved.getId(), saved.getStatus());
    return saved;
  }

  @Transactional
  public Task updateStatus(UUID id, TaskStatus status) {
    Task existing = getTask(id);
    existing.setStatus(status);
    Task saved = repository.save(existing);
    logger.info("Status change task id={} status={}", saved.getId(), saved.getStatus());
    return saved;
  }

  @Transactional
  public void deleteTask(UUID id) {
    if (!repository.existsById(id)) {
      throw new ResponseStatusException(NOT_FOUND, "Task not found");
    }
    repository.deleteById(id);
    logger.info("Deleted task id={}", id);
  }
}
