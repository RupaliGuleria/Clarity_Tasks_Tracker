package com.clarity.todo.domain;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = false)
public class TaskStatusConverter implements AttributeConverter<TaskStatus, String> {
  @Override
  public String convertToDatabaseColumn(TaskStatus attribute) {
    if (attribute == null) return null;
    return attribute.name();
  }

  @Override
  public TaskStatus convertToEntityAttribute(String dbData) {
    if (dbData == null || dbData.isBlank()) return null;
    String normalized = dbData.trim().toUpperCase();
    if ("PENDING".equals(normalized)) {
      return TaskStatus.IN_PROGRESS;
    }
    return TaskStatus.valueOf(normalized);
  }
}
