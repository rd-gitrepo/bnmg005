package com.clemgithub.bnmg004.backuprestore.controller;

import com.clemgithub.bnmg004.base.backuprestore.controller.BackupRestoreBaseController;
import com.clemgithub.bnmg004.backuprestore.service.BackupRestoreService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping(path = "/rest/snapshot/", produces = "application/json")
public class BackupRestoreController extends BackupRestoreBaseController<BackupRestoreService> {

  public BackupRestoreController(BackupRestoreService backupRestoreService) {
    super(backupRestoreService);
  }
}
