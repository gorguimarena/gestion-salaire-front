import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card.jsx";
import { Button } from "../../components/ui/button.jsx";
import { Pagination } from "../../components/ui/pagination.jsx";
import { useAuthStore } from "../../store/authStore";
import { useCompanyStore } from "../../store/companyStore";
import { useToast } from "../../hooks/use-toast";
import { usersApi } from "../../api/users";

export default function UserManagement() {
  const { user } = useAuthStore();
  const { selectedCompany } = useCompanyStore();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      setError(null);
      try {
        let users;
        if (user?.role === "SUPER_ADMIN") {
          console.log("to list");
          
          if (selectedCompany?.id) {
            // Super admin with selected company - filter users by company
            console.log('Fetching users for company:', selectedCompany.id);
            users = await usersApi.getByCompany(selectedCompany.id);
            console.log('Users fetched for company:', users);
          } else {
            // Super admin without selected company - show all users by default
            console.log('Fetching all users for super admin');
            users = await usersApi.getAll();
            console.log('All users fetched:', users);
          }
        } else if (user?.role === "ADMIN" && user.companyId) {
          console.log('Fetching users for admin company:', user.companyId);
          users = await usersApi.getByCompany(user.companyId);
        } else {
          users = [];
        }
        setUsers(users || []);
        setCurrentPage(1); // Reset to first page when data changes
      } catch (err) {
        console.error('Error fetching users:', err);
        setError(err.message || "Erreur lors du chargement des utilisateurs");
        setUsers([]); // Set empty array on error
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchUsers();
    }
  }, [user, selectedCompany]);

  const getRoleLabel = (role) => {
    const roleName = typeof role === "object" ? role.name : role;
    switch (roleName) {
      case "SUPER_ADMIN":
        return "Super Admin";
      case "ADMIN":
        return "Administrateur";
      case "CASHIER":
        return "Caissier";
      default:
        return roleName;
    }
  };

  const handleNewUser = () => {
    if (user?.role === "SUPER_ADMIN") {
      navigate("/users/new");
    } else if (user?.role === "ADMIN") {
      navigate(`/users/new?companyId=${user.companyId}`);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (
      window.confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")
    ) {
      try {
        if (user?.role === "SUPER_ADMIN") {
          await usersApi.delete(userId);
        } else if (user?.role === "ADMIN" && user.companyId) {
          await usersApi.deleteForCompany(user.companyId, userId);
        }

        setUsers(users.filter((u) => u.id !== userId));
        toast({
          title: "Utilisateur supprimé",
          description: "L'utilisateur a été supprimé avec succès",
        });
      } catch (error) {
        toast({
          title: "Erreur",
          description: error.message || "Erreur lors de la suppression",
          variant: "destructive",
        });
      }
    }
  };

  // Pagination logic
  const totalItems = users.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentUsers = users.slice(startIndex, endIndex);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">
            Chargement des utilisateurs...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gestion des Utilisateurs</h1>
          <p className="text-muted-foreground">
            {user?.role === "SUPER_ADMIN"
              ? selectedCompany?.name
                ? `Utilisateurs de ${selectedCompany.name}`
                : "Tous les utilisateurs"
              : `Utilisateurs de ${
                  selectedCompany && typeof selectedCompany.name === "string"
                    ? selectedCompany.name
                    : "l'entreprise"
                }`}
          </p>
        </div>
        <Button className="btn-primary" onClick={handleNewUser}>
          👤 Nouvel Utilisateur
        </Button>
      </div>

      <div className="space-y-4">
        <div className="grid gap-4">
          {currentUsers.length === 0 ? (
            <Card className="card-glass">
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground">Aucun utilisateur trouvé</p>
              </CardContent>
            </Card>
          ) : (
            currentUsers.map((userItem) => (
              <Card key={userItem.id} className="card-glass">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-elegant text-white font-semibold">
                        {userItem.fullName.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-semibold">{userItem.fullName}</h3>
                        <p className="text-sm text-muted-foreground">
                          {userItem.email} • {getRoleLabel(userItem.role)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          userItem.isActive ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {userItem.isActive ? "Actif" : "Inactif"}
                      </span>
                      <Button size="sm" variant="outline">
                        ✏️ Modifier
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteUser(userItem.id)}
                      >
                        🗑️ Supprimer
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
            onPageChange={handlePageChange}
            className="mt-6"
          />
        )}
      </div>
    </div>
  );
}
