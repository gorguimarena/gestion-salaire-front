import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card.jsx';
import { Button } from '../../components/ui/button.jsx';
import { Input } from '../../components/ui/input.jsx';
import { Label } from '../../components/ui/label.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table.jsx';
import { attendanceApi } from '../../api/attendance.js';
import { employeesApi } from '../../api/employees.js';
import { useToast } from '../../hooks/use-toast.js';
import { CheckCircle, XCircle, Clock, Users, Search, X } from 'lucide-react';
import { Badge } from '../../components/ui/badge.jsx';
import { useAuthStore } from '../../store/authStore.js';

export default function AttendanceManagement() {
  const { user } = useAuthStore();
  const isVigile = user?.role === 'VIGILE';

  const [attendances, setAttendances] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [newAttendance, setNewAttendance] = useState({
    workScheduleId: '',
    date: '',
    workedHours: ''
  });
  const [dailyDate, setDailyDate] = useState(new Date().toISOString().split('T')[0]);
  const [presentEmployees, setPresentEmployees] = useState([]);
  const [searchTimeout, setSearchTimeout] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!isVigile) {
      loadEmployees();
      loadAttendances();
    }
  }, [isVigile]);

  const debouncedSearch = useCallback((query) => {
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    const timeout = setTimeout(() => {
      if (query.trim()) {
        searchEmployees(query);
      } else {
        setFilteredEmployees([]);
      }
    }, 300); // 300ms delay

    setSearchTimeout(timeout);
  }, [dailyDate]); // Include dailyDate as dependency

  useEffect(() => {
    if (isVigile) {
      debouncedSearch(searchTerm);
    }
    return () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, [searchTerm, isVigile, debouncedSearch, dailyDate]);

  const loadEmployees = async () => {
    try {
      const response = await employeesApi.getAll();
      setEmployees(response.data || []);
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible de charger les employés',
        variant: 'destructive',
      });
    }
  };

  const searchEmployees = async (query) => {
    if (!query.trim()) {
      setFilteredEmployees([]);
      return;
    }

    try {
      const results = await employeesApi.search(query, dailyDate);
      setFilteredEmployees(results || []);
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Erreur lors de la recherche',
        variant: 'destructive',
      });
      setFilteredEmployees([]);
    }
  };

  const loadAttendances = async () => {
    try {
      setIsLoading(true);
      const params = {};
      if (selectedEmployee) params.employeeId = selectedEmployee;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await attendanceApi.list(params);
      setAttendances(response.data || []);
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible de charger les présences',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateAttendance = async (e) => {
    e.preventDefault();
    try {
      await attendanceApi.create(newAttendance);
      toast({
        title: 'Succès',
        description: 'Présence créée avec succès',
      });
      setNewAttendance({ workScheduleId: '', date: '', workedHours: '' });
      loadAttendances();
    } catch (error) {
      toast({
        title: 'Erreur',
        description: error.message || 'Erreur lors de la création',
        variant: 'destructive',
      });
    }
  };

  const handleValidateAttendance = async (attendanceId) => {
    try {
      await attendanceApi.validate(attendanceId);
      toast({
        title: 'Succès',
        description: 'Présence validée',
      });
      loadAttendances();
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Erreur lors de la validation',
        variant: 'destructive',
      });
    }
  };

  const handleMarkDailyAttendance = async () => {
    try {
      const result = await attendanceApi.markDaily({
        date: dailyDate,
        presentEmployeeIds: presentEmployees,
      });

      if (result.data?.alreadyMarkedCount > 0) {
        toast({
          title: 'Succès partiel',
          description: result.data.message,
          variant: 'default',
        });
      } else {
        toast({
          title: 'Succès',
          description: result.data?.message || `Présences marquées pour ${presentEmployees.length} employés`,
        });
      }

      setPresentEmployees([]);
      loadAttendances();
    } catch (error) {
      toast({
        title: 'Erreur',
        description: error.response?.data?.error || error.message || 'Erreur lors du marquage des présences',
        variant: 'destructive',
      });
    }
  };

  const toggleEmployeePresence = (employeeId) => {
    setPresentEmployees(prev =>
      prev.includes(employeeId)
        ? prev.filter(id => id !== employeeId)
        : [...prev, employeeId]
    );
  };

  const markEmployeePresent = async (employeeId) => {
    try {
      const result = await attendanceApi.markDaily({
        date: dailyDate,
        presentEmployeeIds: [employeeId],
      });

      // Show appropriate message based on the result
      if (result.data?.alreadyMarkedCount > 0) {
        toast({
          title: 'Information',
          description: result.data.message,
          variant: 'default',
        });
      } else {
        toast({
          title: 'Succès',
          description: result.data?.message || 'Présence marquée pour cet employé',
        });
      }

      // Remove from filtered list (since search now excludes already marked employees)
      setFilteredEmployees(prev => prev.filter(emp => emp.id !== employeeId));
    } catch (error) {
      toast({
        title: 'Erreur',
        description: error.response?.data?.error || error.message || 'Erreur lors du marquage de la présence',
        variant: 'destructive',
      });
    }
  };

  const getStatusBadge = (validated) => {
    if (validated) {
      return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Validée</Badge>;
    }
    return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />En attente</Badge>;
  };

  if (isVigile) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Pointage des Employés</h1>
          <p className="text-muted-foreground">Marquer la présence des employés</p>
        </div>

        {/* Date selection */}
        <Card className="card-glass">
          <CardHeader>
            <CardTitle>Date du pointage</CardTitle>
            <CardDescription>Sélectionnez la date pour laquelle vous marquez les présences</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-w-xs">
              <Label htmlFor="dailyDate">Date</Label>
              <Input
                id="dailyDate"
                type="date"
                value={dailyDate}
                onChange={(e) => setDailyDate(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Search and mark presence */}
        <Card className="card-glass">
          <CardHeader>
            <CardTitle>Rechercher et marquer présent</CardTitle>
            <CardDescription>
              Tapez le nom d'un employé pour le rechercher et le marquer présent.
              Seuls les employés sans présence enregistrée pour cette date apparaissent dans les résultats.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher un employé..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-10"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-3 top-3 h-4 w-4 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="space-y-2 max-h-96 overflow-y-auto">
                {searchTerm && filteredEmployees.length === 0 && (
                  <p className="text-center text-muted-foreground py-4">
                    Aucun employé trouvé pour "{searchTerm}"
                  </p>
                )}
                {!searchTerm && (
                  <p className="text-center text-muted-foreground py-4">
                    Tapez un nom pour rechercher un employé
                  </p>
                )}
                {filteredEmployees.map(employee => (
                  <div
                    key={employee.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50"
                  >
                    <div>
                      <h3 className="font-medium">{employee.fullName}</h3>
                      <p className="text-sm text-muted-foreground">{employee.position || 'Sans poste'}</p>
                    </div>
                    <Button
                      onClick={() => markEmployeePresent(employee.id)}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Présent
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Admin interface
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Gestion des Présences</h1>
        <p className="text-muted-foreground">Gérer les pointages des employés</p>
      </div>

      {/* Filtres */}
      <Card className="card-glass">
        <CardHeader>
          <CardTitle>Filtres</CardTitle>
          <CardDescription>Filtrer les présences par employé et période</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="employee">Employé</Label>
              <select
                id="employee"
                value={selectedEmployee}
                onChange={(e) => setSelectedEmployee(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Tous les employés</option>
                {employees.map(employee => (
                  <option key={employee.id} value={employee.id}>
                    {employee.fullName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="startDate">Date début</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="endDate">Date fin</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={loadAttendances} disabled={isLoading}>
                {isLoading ? 'Chargement...' : 'Filtrer'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Marquage quotidien des présences */}
      <Card className="card-glass">
        <CardHeader>
          <CardTitle>Marquage Quotidien des Présences</CardTitle>
          <CardDescription>Marquer les présences des employés pour une journée</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="dailyDate">Date</Label>
              <Input
                id="dailyDate"
                type="date"
                value={dailyDate}
                onChange={(e) => setDailyDate(e.target.value)}
              />
            </div>
            <div>
              <Label>Employés présents</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 mt-2">
                {employees.map(employee => (
                  <div key={employee.id} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={`emp-${employee.id}`}
                      checked={presentEmployees.includes(employee.id)}
                      onChange={() => toggleEmployeePresence(employee.id)}
                      className="rounded"
                    />
                    <Label htmlFor={`emp-${employee.id}`} className="text-sm">
                      {employee.fullName}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
            <Button onClick={handleMarkDailyAttendance} disabled={presentEmployees.length === 0}>
              <Users className="w-4 h-4 mr-2" />
              Marquer les présences ({presentEmployees.length} sélectionnés)
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Nouvelle présence */}
      <Card className="card-glass">
        <CardHeader>
          <CardTitle>Ajouter une Présence</CardTitle>
          <CardDescription>Enregistrer une nouvelle présence</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreateAttendance} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="workScheduleId">Planning de travail</Label>
              <Input
                id="workScheduleId"
                value={newAttendance.workScheduleId}
                onChange={(e) => setNewAttendance(prev => ({ ...prev, workScheduleId: e.target.value }))}
                placeholder="ID du planning"
                required
              />
            </div>
            <div>
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={newAttendance.date}
                onChange={(e) => setNewAttendance(prev => ({ ...prev, date: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="workedHours">Heures travaillées</Label>
              <Input
                id="workedHours"
                type="number"
                value={newAttendance.workedHours}
                onChange={(e) => setNewAttendance(prev => ({ ...prev, workedHours: e.target.value }))}
                placeholder="8"
              />
            </div>
            <div className="flex items-end">
              <Button type="submit">Ajouter</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Liste des présences */}
      <Card className="card-glass">
        <CardHeader>
          <CardTitle>Présences</CardTitle>
          <CardDescription>Liste des présences enregistrées</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employé</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Heures travaillées</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {attendances.map(attendance => (
                <TableRow key={attendance.id}>
                  <TableCell>{attendance.workSchedule?.employee?.fullName}</TableCell>
                  <TableCell>{new Date(attendance.date).toLocaleDateString()}</TableCell>
                  <TableCell>{attendance.workedHours || '-'}</TableCell>
                  <TableCell>{getStatusBadge(attendance.validated)}</TableCell>
                  <TableCell>
                    {!attendance.validated && (
                      <Button
                        size="sm"
                        onClick={() => handleValidateAttendance(attendance.id)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Valider
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {attendances.length === 0 && (
            <p className="text-center text-muted-foreground py-8">
              Aucune présence trouvée
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
