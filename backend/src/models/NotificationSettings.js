const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const NotificationSettings = sequelize.define('NotificationSettings', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      field: 'user_id',
      references: {
        model: 'users',
        key: 'id'
      }
    },
    whatsappNumber: {
      type: DataTypes.STRING,
      allowNull: true,
      field: 'whatsapp_number',
      validate: {
        is: /^[\+]?[1-9][\d]{0,15}$/
      }
    },
    dailyNotifications: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'daily_notifications'
    },
    monthlyNotifications: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'monthly_notifications'
    },
    yearlyNotifications: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'yearly_notifications'
    },
    budgetAlerts: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'budget_alerts'
    },
    dailyTime: {
      type: DataTypes.TIME,
      defaultValue: '20:00',
      field: 'daily_time'
    },
    monthlyTime: {
      type: DataTypes.TIME,
      defaultValue: '20:00',
      field: 'monthly_time'
    },
    yearlyTime: {
      type: DataTypes.TIME,
      defaultValue: '20:00',
      field: 'yearly_time'
    },
    budgetAlertThreshold: {
      type: DataTypes.INTEGER,
      defaultValue: 80,
      field: 'budget_alert_threshold',
      validate: {
        min: 1,
        max: 100
      }
    },
    timezone: {
      type: DataTypes.STRING,
      defaultValue: 'Europe/Paris',
      validate: {
        len: [1, 50]
      }
    },
    language: {
      type: DataTypes.STRING,
      defaultValue: 'fr',
      validate: {
        isIn: [['fr', 'en', 'es', 'de', 'it']]
      }
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active'
    },
    lastDailyNotification: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'last_daily_notification'
    },
    lastMonthlyNotification: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'last_monthly_notification'
    },
    lastYearlyNotification: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'last_yearly_notification'
    },
    lastBudgetAlert: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'last_budget_alert'
    },
    notificationPreferences: {
      type: DataTypes.JSON,
      defaultValue: {
        sound: true,
        vibration: true,
        priority: 'normal'
      },
      field: 'notification_preferences'
    }
  }, {
    tableName: 'notification_settings',
    indexes: [
      {
        unique: true,
        fields: ['user_id']
      },
      {
        fields: ['whatsapp_number']
      },
      {
        fields: ['is_active']
      },
      {
        fields: ['daily_notifications']
      },
      {
        fields: ['monthly_notifications']
      },
      {
        fields: ['yearly_notifications']
      },
      {
        fields: ['budget_alerts']
      }
    ],
    hooks: {
      beforeCreate: (settings) => {
        // S'assurer que les heures sont au format correct
        if (settings.dailyTime && typeof settings.dailyTime === 'string') {
          settings.dailyTime = settings.dailyTime;
        }
        if (settings.monthlyTime && typeof settings.monthlyTime === 'string') {
          settings.monthlyTime = settings.monthlyTime;
        }
        if (settings.yearlyTime && typeof settings.yearlyTime === 'string') {
          settings.yearlyTime = settings.yearlyTime;
        }
      }
    }
  });

  // Méthodes d'instance
  NotificationSettings.prototype.isWhatsappConfigured = function() {
    return this.whatsappNumber && this.whatsappNumber.length > 0;
  };

  NotificationSettings.prototype.canSendDailyNotification = function() {
    if (!this.dailyNotifications || !this.isWhatsappConfigured()) {
      return false;
    }

    const today = new Date();
    const lastNotification = this.lastDailyNotification;
    
    if (!lastNotification) return true;
    
    const lastNotificationDate = new Date(lastNotification);
    return lastNotificationDate.toDateString() !== today.toDateString();
  };

  NotificationSettings.prototype.canSendMonthlyNotification = function() {
    if (!this.monthlyNotifications || !this.isWhatsappConfigured()) {
      return false;
    }

    const today = new Date();
    const lastNotification = this.lastMonthlyNotification;
    
    if (!lastNotification) return true;
    
    const lastNotificationDate = new Date(lastNotification);
    return lastNotificationDate.getMonth() !== today.getMonth() || 
           lastNotificationDate.getFullYear() !== today.getFullYear();
  };

  NotificationSettings.prototype.canSendYearlyNotification = function() {
    if (!this.yearlyNotifications || !this.isWhatsappConfigured()) {
      return false;
    }

    const today = new Date();
    const lastNotification = this.lastYearlyNotification;
    
    if (!lastNotification) return true;
    
    const lastNotificationDate = new Date(lastNotification);
    return lastNotificationDate.getFullYear() !== today.getFullYear();
  };

  NotificationSettings.prototype.canSendBudgetAlert = function() {
    if (!this.budgetAlerts || !this.isWhatsappConfigured()) {
      return false;
    }

    const today = new Date();
    const lastAlert = this.lastBudgetAlert;
    
    if (!lastAlert) return true;
    
    const lastAlertDate = new Date(lastAlert);
    const hoursSinceLastAlert = (today - lastAlertDate) / (1000 * 60 * 60);
    
    // Ne pas envoyer d'alerte plus d'une fois par jour
    return hoursSinceLastAlert >= 24;
  };

  NotificationSettings.prototype.updateLastNotification = function(type) {
    const now = new Date();
    
    switch (type) {
      case 'daily':
        this.lastDailyNotification = now;
        break;
      case 'monthly':
        this.lastMonthlyNotification = now;
        break;
      case 'yearly':
        this.lastYearlyNotification = now;
        break;
      case 'budget_alert':
        this.lastBudgetAlert = now;
        break;
    }
    
    return this.save();
  };

  // Méthodes statiques
  NotificationSettings.getUserSettings = function(userId) {
    return this.findOne({
      where: { userId }
    });
  };

  NotificationSettings.createOrUpdate = function(userId, settingsData) {
    return this.findOrCreate({
      where: { userId },
      defaults: {
        ...settingsData,
        userId
      }
    });
  };

  NotificationSettings.getActiveUsers = function() {
    return this.findAll({
      where: {
        isActive: true,
        whatsappNumber: {
          [sequelize.Sequelize.Op.ne]: null
        }
      },
      include: [
        {
          model: sequelize.models.User,
          as: 'user',
          required: true
        }
      ]
    });
  };

  NotificationSettings.getUsersForDailyNotification = function() {
    return this.findAll({
      where: {
        isActive: true,
        dailyNotifications: true,
        whatsappNumber: {
          [sequelize.Sequelize.Op.ne]: null
        }
      },
      include: [
        {
          model: sequelize.models.User,
          as: 'user',
          required: true
        }
      ]
    });
  };

  NotificationSettings.getUsersForMonthlyNotification = function() {
    return this.findAll({
      where: {
        isActive: true,
        monthlyNotifications: true,
        whatsappNumber: {
          [sequelize.Sequelize.Op.ne]: null
        }
      },
      include: [
        {
          model: sequelize.models.User,
          as: 'user',
          required: true
        }
      ]
    });
  };

  NotificationSettings.getUsersForYearlyNotification = function() {
    return this.findAll({
      where: {
        isActive: true,
        yearlyNotifications: true,
        whatsappNumber: {
          [sequelize.Sequelize.Op.ne]: null
        }
      },
      include: [
        {
          model: sequelize.models.User,
          as: 'user',
          required: true
        }
      ]
    });
  };

  return NotificationSettings;
};













