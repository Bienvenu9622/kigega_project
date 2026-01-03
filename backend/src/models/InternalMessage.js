const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const InternalMessage = sequelize.define('InternalMessage', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    type: {
      type: DataTypes.ENUM('weekly_report', 'daily_summary', 'budget_alert', 'system', 'info'),
      allowNull: false,
      defaultValue: 'system'
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        len: [1, 200]
      }
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    isRead: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_read'
    },
    readAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'read_at'
    },
    metadata: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: {}
    }
  }, {
    tableName: 'internal_messages',
    indexes: [
      {
        fields: ['user_id']
      },
      {
        fields: ['is_read']
      },
      {
        fields: ['type']
      },
      {
        fields: ['created_at']
      }
    ]
  });

  // Relations
  InternalMessage.associate = (models) => {
    InternalMessage.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'user'
    });
  };

  // Méthodes d'instance
  InternalMessage.prototype.markAsRead = function() {
    this.isRead = true;
    this.readAt = new Date();
    return this.save();
  };

  // Méthodes statiques
  InternalMessage.getUnreadCount = function(userId) {
    return this.count({
      where: {
        userId,
        isRead: false
      }
    });
  };

  InternalMessage.getUserMessages = function(userId, options = {}) {
    const { limit = 50, offset = 0, type = null, isRead = null } = options;
    
    const where = { userId };
    if (type) where.type = type;
    if (isRead !== null) where.isRead = isRead;

    return this.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit,
      offset
    });
  };

  InternalMessage.createWeeklyReport = function(userId, weeklyTotal, startDate, endDate, expenses = []) {
    const title = `📊 Rapport hebdomadaire - ${startDate} au ${endDate}`;
    const content = `
      <div class="weekly-report">
        <h3>Résumé de vos dépenses de la semaine</h3>
        <p><strong>Période:</strong> ${startDate} au ${endDate}</p>
        <p><strong>Total des dépenses:</strong> ${weeklyTotal.toFixed(2)}€</p>
        <p><strong>Nombre de transactions:</strong> ${expenses.length}</p>
        ${expenses.length > 0 ? `
          <h4>Détails des dépenses:</h4>
          <ul>
            ${expenses.slice(0, 10).map(exp => `
              <li>${exp.category || exp.categoryName || 'Autre'}: ${parseFloat(exp.amount || 0).toFixed(2)}€ - ${exp.description || 'Sans description'}</li>
            `).join('')}
          </ul>
        ` : '<p>Aucune dépense enregistrée cette semaine.</p>'}
        <p>Continuez à bien gérer votre budget ! 💰</p>
      </div>
    `;

    return this.create({
      userId,
      type: 'weekly_report',
      title,
      content,
      metadata: {
        weeklyTotal,
        startDate,
        endDate,
        expenseCount: expenses.length
      }
    });
  };

  return InternalMessage;
};

