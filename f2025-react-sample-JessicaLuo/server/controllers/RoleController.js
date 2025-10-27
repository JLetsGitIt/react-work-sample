const RoleService = require('../services/RoleService');

exports.getAllRoles = async (req, res) => {
  try {
    const roles = await RoleService.getAllRoles();
    res.status(200).json(roles);
  } catch (err) {
    res.status(500).json({
      code: "INTERNAL_ERROR",
      message: "Internal server error"
    });
  }
};

exports.getRoleById = async (req, res) => {
  try {
    const roleId = parseInt(req.params.id, 10);

    if (isNaN(roleId)) {
      return res.status(400).json({ 
        code: "INVALID_ID",
        message: "Invalid role ID format" 
      });
    }

    const role = await RoleService.getRoleById(roleId);

    if (!role) {
      return res.status(404).json({
        code: "ROLE_NOT_FOUND",
        message: `Role with ID ${roleId} not found`
      });
    }

    res.status(200).json(role);
  } catch (err) {
    res.status(500).json({
      code: "INTERNAL_ERROR",
      message: "Internal server error"
    });
  }
};

exports.getSalaryTrendByRoleId = async (req, res) => {
  try {
    const roleId = parseInt(req.params.id, 10);
    if (!roleId || isNaN(roleId)) {
      return res.status(400).json({
        code: "INVALID_ID",
        message: "Invalid role ID format" 
      });
    }

    const salaryTrend = await RoleService.getSalaryTrendByRoleId(roleId);

    if (!salaryTrend) {
      return res.status(404).json({
        code: "ROLE_NOT_FOUND",
        message: `Role id not found`
      });
    }

    res.status(200).json({ roleInfo: salaryTrend });
  } catch (err) {
    res.status(500).json({
      code: "INTERNAL_ERROR",
      message: "Internal server error"
    });
  }
};
